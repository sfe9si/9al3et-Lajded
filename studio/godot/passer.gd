extends CharacterBody3D

const RADIUS = 0.34
const HEIGHT = 1.78
var animation: AnimationPlayer
var model: Node3D
var start: Vector3
var end: Vector3
var outbound = true
var pace: float
var avoid = 0.0
var stalled = 0.0

func setup(id: int, origin: Vector3, target: Vector3, fraction: float, speed: float):
	start = origin
	end = target
	position = origin.lerp(target,fraction)
	pace = speed
	collision_layer = 2
	collision_mask = 3
	motion_mode = MOTION_MODE_FLOATING
	var body = CollisionShape3D.new()
	body.shape = CapsuleShape3D.new()
	body.shape.radius = RADIUS
	body.shape.height = HEIGHT
	body.position.y = HEIGHT/2 + 0.03
	add_child(body)
	var doc = GLTFDocument.new()
	var state = GLTFState.new()
	var packed = FileAccess.get_file_as_bytes("res://people/%d.bytes" % id)
	var raw = packed.decompress_dynamic(200000, FileAccess.COMPRESSION_GZIP)
	var result = doc.append_from_buffer(raw,"",state)
	if result != OK:
		push_error("Failed loading resident %d" % id)
		queue_free()
		return
	model = doc.generate_scene(state)
	add_child(model)
	animation = model.find_child("*AnimationPlayer*",true,false)
	animation.get_animation("Walk").loop_mode = Animation.LOOP_LINEAR
	retarget()
	animation.play("Passage" if animation.has_animation("Passage") else "Walk")
	animation.seek(fraction,true)
	model.rotation.y = atan2(target.x-origin.x,target.z-origin.z)

func advance(dt: float):
	var goal = end if outbound else start
	if position.distance_to(goal)<0.18 or stalled>1.2:
		outbound = not outbound
		stalled = 0
		avoid = 0
		goal = end if outbound else start
	var forward = position.direction_to(goal)
	var axis: Vector3 = start.direction_to(end) * (1 if outbound else -1)
	avoid = maxf(0,avoid-dt)
	if avoid<=0:
		var probe = KinematicCollision3D.new()
		if test_move(global_transform,forward*0.16,probe) and probe.get_collider() is CharacterBody3D:
			avoid = 0.94/pace
	if avoid>0:
		forward = (axis.cross(Vector3.UP)+axis*0.23).normalized()
	var before = position
	velocity = forward*pace
	move_and_slide()
	for i in get_slide_collision_count():
		var other = get_slide_collision(i).get_collider()
		if other is CharacterBody3D and avoid<=0:
			avoid = 0.94/pace
	var travel = position-before
	var speed = travel.length()/dt
	stalled = stalled+dt if speed<0.12 else 0.0
	if speed>0.06:
		model.rotation.y = lerp_angle(model.rotation.y,atan2(travel.x,travel.z),minf(dt*12,1))
	animation.speed_scale = speed/1.40

# BoneDry sample times are normalized to a one-second stride.
static var motion = JSON.parse_string(FileAccess.get_file_as_string("res://step.json"))

func retarget():
	var clip = animation.get_animation("Walk").duplicate()
	var skeleton = model.find_child("*Skeleton3D*",true,false)
	var count = 0
	for foot in ["LeftFoot","RightFoot"]:
		var track = clip.add_track(Animation.TYPE_ROTATION_3D)
		clip.track_set_path(track,NodePath("Skeleton3D:"+foot))
	for i in clip.get_track_count():
		if clip.track_get_type(i)!=Animation.TYPE_ROTATION_3D:
			continue
		var joint = str(clip.track_get_path(i)).get_slice(":",1)
		if not motion.has(joint):
			continue
		count += 1
		while clip.track_get_key_count(i)>0:
			clip.track_remove_key(i,0)
		var rotations = motion[joint]
		var neutral = skeleton.get_bone_rest(skeleton.find_bone(joint)).basis.get_rotation_quaternion()
		for k in rotations.size():
			clip.rotation_track_insert_key(i,k/30.0,neutral*Quaternion(Vector3.RIGHT,rotations[k]))
	assert(count==10)
	if count==10:
		clip.loop_mode = Animation.LOOP_LINEAR
		animation.get_animation_library("").add_animation("Passage",clip)
