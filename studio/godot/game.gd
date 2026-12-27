extends Node3D

const TARGET = {"intro":7,"witness":4,"mechanic":2,"public":6,"private":5,"fix":3}
var assets = {}
var places
var story
var current
var nav = preload("res://navigator.gd").new()
const Passer = preload("res://passer.gd")
var crowd = []
var player = CharacterBody3D.new()
var camera = Camera3D.new()
var hud = Label.new()
var card = VBoxContainer.new()
var message = Label.new()
var marker = Label3D.new()
var language = 0
var paid = false
var voice = AudioStreamPlayer.new()
var tape = preload("res://tape.gd").new()
var face = preload("res://face.gd").new()

func data(file):
	return JSON.parse_string(FileAccess.get_file_as_string(ProjectSettings.globalize_path("res://").path_join("../../lab/"+file+".json")))

func bake(parts):
	var surface = SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	for part in parts:
		var coords = part[1]
		surface.set_color(Color.hex((int(part[0]) << 8) | 255))
		for index in part[2]:
			var i = int(index)*3
			surface.add_vertex(Vector3(coords[i],coords[i+1],coords[i+2])*0.0001)
	surface.generate_normals(true)
	var mat = StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	surface.set_material(mat)
	return surface.commit()

func prop(key,pos):
	var item = MeshInstance3D.new()
	item.mesh = assets[key]
	add_child(item)
	item.position = pos
	return item

func block(pos,size,tint,solid=true):
	var item = MeshInstance3D.new()
	item.mesh = BoxMesh.new()
	item.mesh.size = size
	var mat = StandardMaterial3D.new()
	mat.albedo_color = Color(tint)
	item.mesh.material = mat
	add_child(item)
	item.position = pos
	if solid:
		var body = StaticBody3D.new()
		item.add_child(body)
		hitbox(body,size)

func hitbox(body,size):
	var shape = CollisionShape3D.new()
	shape.shape = BoxShape3D.new()
	shape.shape.size = size
	body.add_child(shape)

func point(i):
	return Vector3(places[i][1],0,places[i][2])

func build():
	var city = data("city")
	city.merge(data("../souk/district"))
	for key in ["awning","awningRed","bench","agave","oranges","post","lantern","toolbox",
		"collector","waterTank","dish","ventRoof","aerial","shutterjade","shutterblue",
		"shutterclay","sash","lampPost","table","coffee","cards","stool","voussoirs","bollard","cabinet"]:
		var parts = []
		for tint in city[key][1]:
			parts.append([tint,city[key][0],city[key][1][tint]])
		assets[key] = bake(parts)
	var phone = data("phone")
	for p in phone:
		p[0] = {"steel":0xa6b0b3,"vermilion":0xc73518,"glass":0xadffed,"rubber":0x182129}[p[0]]
	assets.phone = bake(phone)
	var sun = DirectionalLight3D.new()
	add_child(sun)
	sun.rotation_degrees = Vector3(-42,-35,0)
	sun.shadow_enabled = true
	sun.light_color = Color("ffe1af")
	var env = Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = Sky.new()
	env.sky.sky_material = ProceduralSkyMaterial.new()
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("b9cbe0")
	env.ambient_light_energy = 0.6
	camera.environment = env
	block(Vector3(0,-0.1,19),Vector3(102,0.2,46),"cbb299")
	for i in range(-12,13):
		block(Vector3(i*4,0.005,18),Vector3(2,0.01,0.12),"fff3cb",false)
	for side in [-1,1]:
		block(Vector3(side*50,3,19),Vector3(2,6,46),"cc936b")
		block(Vector3(0,3,19+side*22),Vector3(98,6,2),"ddb887")
		for x in range(-48,49,3):
			block(Vector3(x,6,19+side*22),Vector3(1.4,1.6,2),"ddb887")
	for i in range(5):
		var p = point(i)
		var h = 5.8 + i%3*2.2
		block(p+Vector3(0,h/2,5),Vector3(7,h,5),["ead2ab","c69e84","eedbbb","edbc87","f4eada"][i])
		block(p+Vector3(0,1.25,2.45),Vector3(5,2.5,0.1),"214452")
		for x in [-2,0,2]:
			for y in range(4,int(h),2):
				block(p+Vector3(x,y,2.4),Vector3(1.2,1.4,0.2),"265359",false)
				var frame = prop("sash",p+Vector3(x,y,2.27))
				frame.scale = Vector3(.81,.8,1)
				frame.rotation.y = PI
				for side in [-1,1]:
					var shutter = prop(["shutterjade","shutterblue","shutterclay"][i%3],p+Vector3(x+.79*side,y,2.28))
					shutter.scale = Vector3(.78,.8,1)
					shutter.rotation.y = PI
		prop(["collector","waterTank","dish","ventRoof","aerial"][i],p+Vector3(1,h,4)).rotation.y = PI
		if i in [2,3]:
			var cabinet = prop("cabinet",p+Vector3(-1.8,0,1.6))
			cabinet.rotation.y = PI
			cabinet.create_trimesh_collision()
		prop("awningRed" if i%2 else "awning",p+Vector3(0,3,2.5)).rotation.y = PI
		var signboard = Label3D.new()
		add_child(signboard)
		signboard.position = p+Vector3(0,2.15,1.3)
		signboard.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		signboard.text = places[i][0]
		signboard.pixel_size = 0.008
		prop("lantern",p+Vector3(2.9,2.1,2.2))
		prop("agave",p+Vector3(-3,0,1.8)).create_trimesh_collision()
		prop("toolbox" if i in [2,3] else "oranges",p+Vector3(1.8,0,1.7)).create_trimesh_collision()
	for x in range(-42,43,6):
		prop("lampPost" if x%18==0 else "bollard",Vector3(x,0,21)).create_trimesh_collision()
	for side in [-1,1]:
		var center = point(4)+Vector3(side*3.9,0,-2)
		prop("table",center).create_trimesh_collision()
		prop("cards",center+Vector3(0,.852,-.14))
		for seat in [-1,1]:
			prop("coffee",center+Vector3(.19*seat,.851,.08))
			prop("stool",center+Vector3(0,0,seat)).create_trimesh_collision()
	var arch = prop("voussoirs",point(5)+Vector3(0,2.14,-.91))
	arch.scale = Vector3(.74,.7,1)
	arch.create_trimesh_collision()
	prop("bench",point(6)+Vector3(0,0,1)).create_trimesh_collision()
	prop("phone",point(7))
	var booth = StaticBody3D.new()
	add_child(booth)
	booth.position = point(7)+Vector3(0,0.92,0.05)
	hitbox(booth,Vector3(0.73,1.84,0.54))
	for x in [-4,4]:
		block(point(5)+Vector3(x,3,-3),Vector3(4,6,4),"dba86b")
	block(point(5)+Vector3(0,5,-3),Vector3(5,2,4),"dba86b")

func _ready():
	places = data("scene").places
	story = data("last")
	current = story
	add_child(player)
	player.collision_mask = 3
	hitbox(player,Vector3(0.6,1.8,0.6))
	player.position = point(7)+Vector3(0,0.91,5)
	player.add_child(camera)
	camera.position.y = 0.7
	build()
	for route in [[1,-31,15,28,15,0.30,1.26],[2,39,15,-31,15,0.32,1.1],[3,-36,23,40,23,0.43,1.32],[4,35,10,-37,10,0.45,1.17],[2,-34,35,36,35,0.20,1.36],[4,39,23,-38,23,0.14,1.4],[1,24,5,24,19,0.6,1.2],[3,-20,19,-20,4,0.24,1.23]]:
		var npc = Passer.new()
		add_child(npc)
		npc.setup(route[0],Vector3(route[1],0,route[2]),Vector3(route[3],0,route[4]),route[5],route[6])
		crowd.append(npc)
	add_child(marker)
	marker.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	marker.modulate = Color("ffe171")
	marker.text = "◆"
	marker.pixel_size = 0.016
	add_child(hud)
	add_child(nav)
	hud.position = Vector2(24,20)
	hud.add_theme_font_size_override("font_size",21)
	hud.add_theme_constant_override("outline_size",7)
	hud.add_theme_color_override("font_outline_color",Color.BLACK)
	var panel = PanelContainer.new()
	add_child(panel)
	panel.position = Vector2(206,148)
	panel.custom_minimum_size.x = 740
	panel.add_child(card)
	card.add_child(face)
	var row = HBoxContainer.new()
	card.add_child(row)
	var detail = VBoxContainer.new()
	row.add_child(detail)
	detail.add_child(tape)
	var hint = Label.new()
	detail.add_child(hint)
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hint.text = "3D  /  ↻"
	row.add_child(message)
	message.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	message.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	message.add_theme_font_size_override("font_size",23)
	card.hide()
	panel.visible = false
	add_child(voice)
	if FileAccess.file_exists("res://music.wav"):
		var music = AudioStreamPlayer.new()
		add_child(music)
		music.stream = AudioStreamWAV.load_from_file("res://music.wav")
		music.volume_db = -15
		music.finished.connect(music.play)
		music.play()
	if FileAccess.file_exists("res://face.json") and FileAccess.file_exists("res://voice.wav"):
		face.frames = JSON.parse_string(FileAccess.get_file_as_string("res://face.json"))
		voice.stream = AudioStreamWAV.load_from_file("res://voice.wav")
	face.audio = voice
	if "--test" in OS.get_cmdline_user_args():
		test()

func distance():
	return (player.position*Vector3(1,0,1)).distance_to(point(TARGET[current.id]))

func interact():
	if not card.visible and not nav.expanded and distance()<2.6:
		talk()

func switch_language():
	language = 1-language
	if card.visible:
		talk()

func _unhandled_input(event):
	if event is InputEventKey and event.pressed and not event.echo and event.keycode == KEY_M:
		nav.toggle()
	if nav.expanded:
		return
	if event is InputEventScreenDrag and event.position.x>320 and not card.visible:
		player.rotate_y(-event.relative.x*0.005)
		camera.rotation.x = clamp(camera.rotation.x-event.relative.y*0.004,-1.1,1.1)
	if event is InputEventMouseMotion and event.device == InputEvent.DEVICE_ID_EMULATION:
		return
	if event is InputEventMouseMotion and event.button_mask & MOUSE_BUTTON_MASK_LEFT and not card.visible:
		player.rotate_y(-event.relative.x*0.005)
		camera.rotation.x = clamp(camera.rotation.x-event.relative.y*0.004,-1.1,1.1)
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_TAB:
			switch_language()
		if event.keycode == KEY_E:
			interact()
		if card.visible and event.keycode in [KEY_1,KEY_2] and event.keycode-KEY_1 < card.get_child_count()-2:
			choose(event.keycode-KEY_1)

func talk():
	nav.stick._reset()
	nav.stick.hide()
	nav.use_button.hide()
	for button in card.get_children().slice(2):
		card.remove_child(button)
		button.queue_free()
	card.get_parent().show()
	card.show()
	message.text = current.text[language]
	face.visible = current.id=="intro" and voice.stream!=null
	if face.visible:
		voice.play()
	if not current.choices and not paid:
		paid = true
		message.text += "   +32 DT"
	for i in range(max(1,current.choices.size())):
		var b = Button.new()
		b.text = str(i+1)+"   "+(current.choices[i][0][language] if current.choices else ["Rejouer","إعادة"][language])
		b.custom_minimum_size.y = 48
		b.pressed.connect(choose.bind(i))
		card.add_child(b)

func choose(i):
	nav.stick.visible = nav.mobile
	voice.stop()
	card.hide()
	card.get_parent().hide()
	current = current.choices[i][1] if current.choices else story

func _physics_process(dt):
	var p = point(TARGET[current.id])
	marker.position = p+Vector3.UP*2.6
	marker.visible = not card.visible
	if not card.visible:
		nav.update_path()
	var guide = p
	if nav.path.size()>2 and distance()>=2.6:
		guide = Vector3(nav.path[2].x,0,nav.path[2].y)
	var delta_pos = player.to_local(guide)
	var angle = rad_to_deg(atan2(delta_pos.x,-delta_pos.z))
	var direction = "↑" if abs(angle)<12 else ("→" if angle>0 else "←")
	hud.text = "9al3et Lajded    /    DERNIER APPEL    /    %d DT\n%s  %s   %d m   %s\nZQSD · WASD    /    ← →    /    M GPS    /    Tab FR ع" % [32 if paid else 0,direction,places[TARGET[current.id]][0],round(distance())," [E]" if distance()<2.6 else ""]
	if nav.mobile:
		hud.text = hud.text.get_slice("\n",0)+"\n"+hud.text.get_slice("\n",1).replace("[E]","")
	if card.visible or nav.expanded:
		return
	player.rotate_y((int(Input.is_key_pressed(KEY_LEFT))-int(Input.is_key_pressed(KEY_RIGHT)))*dt*2.2)
	var move = Vector3(int(Input.is_key_pressed(KEY_D))-int(Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_Q)),0,int(Input.is_key_pressed(KEY_S))-int(Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_Z)))
	move += Vector3(nav.stick.output.x,0,nav.stick.output.y)
	player.velocity = player.basis*move.limit_length(1.0)*5.0+Vector3.DOWN*2
	player.move_and_slide()
	for npc in crowd:
		npc.advance(dt)

func test():
	await get_tree().physics_frame
	assert(player.test_move(player.transform,Vector3.DOWN))
	if "--contacts" in OS.get_cmdline_user_args():
		set_physics_process(false)
		await check_contacts()
		set_physics_process(true)
	assert(player.test_move(player.transform,Vector3(0,0,-6)))
	var start = player.position
	var forward = InputEventKey.new()
	forward.keycode = KEY_W
	forward.pressed = true
	Input.parse_input_event(forward)
	Input.flush_buffered_events()
	for step in range(10):
		await get_tree().physics_frame
	forward.pressed = false
	Input.parse_input_event(forward)
	Input.flush_buffered_events()
	assert(player.position.z < start.z-0.3)
	if nav.mobile:
		var finger = InputEventScreenTouch.new()
		finger.index = 1
		finger.position = Vector2(138,452)
		finger.pressed = true
		start = player.position
		get_viewport().push_input(finger,true)
		for tick in range(6):
			await get_tree().physics_frame
		assert(player.position.z < start.z-0.2)
		finger.pressed = false
		get_viewport().push_input(finger,true)
		assert(nav.stick.output == Vector2.ZERO)
		print("PASS joystick press / movement / release")
	nav.toggle()
	await get_tree().process_frame
	assert(nav.expanded)
	nav.toggle()
	for a in [0,1]:
		for b in [0,1]:
			language = b
			for option in [a,b,0]:
				nav.update_path()
				assert(not nav.path.is_empty())
				for pos in nav.path:
					assert(not nav.grid.is_point_solid(Vector2i(pos)))
				var stop = nav.path[-1]
				player.position = Vector3(stop.x,0.91,stop.y)
				assert(distance()<2.6)
				interact()
				assert(card.is_visible_in_tree())
				assert(tape.preview.get_width()==140 and tape.cassette.get_child_count()>=7)
				tape.pressed.emit()
				assert(tape.inspecting)
				tape._process(0.25)
				assert(abs(tape.cassette.basis.x.z)>0.001)
				choose(option)
				assert(not tape.inspecting)
			assert(current.id=="intro" and paid)
	print("PASS cassette preview / 3D inspection / close")
	print("PASS GPS / 4 paths / ground / phone")
	get_tree().quit()

func check_contacts():
	var a = crowd[0]
	var b = crowd[1]
	var initial = player.position
	var saved = []
	for npc in [a,b]:
		saved.append([npc.position,npc.start,npc.end])
		assert(npc.animation.is_playing() and npc.animation.current_animation=="Passage" and npc.animation.has_animation("Walk"))
	a.position = Vector3(0,0,15)
	await get_tree().physics_frame
	for approach in [Vector3.FORWARD,Vector3.RIGHT]:
		player.position = a.position+Vector3.UP*0.91-approach*2
		var hit = player.move_and_collide(approach*4)
		assert(hit and hit.get_collider()==a)
		assert(absf((player.position-a.position).dot(approach)+0.64)<0.015)
		assert(not player.move_and_collide(-approach))
	player.position = Vector3(0,0.91,15)
	a.start = Vector3(-3,0,15)
	a.end = Vector3(3,0,15)
	a.position = a.start
	var dodged = false
	for tick in 350:
		await get_tree().physics_frame
		a.advance(1.0/60)
		assert(Vector2(a.position.x,a.position.z-15).length()>0.635)
		dodged = dodged or a.avoid>0
	assert(dodged and a.position.x>0.8)
	player.position = initial
	a.position = a.start
	b.start = a.end
	b.end = a.start
	b.position = b.start
	for tick in 350:
		await get_tree().physics_frame
		a.advance(1.0/60)
		b.advance(1.0/60)
		assert(a.position.distance_to(b.position)>0.675)
	assert(a.position.x>b.position.x)
	for i in 2:
		var person = crowd[i]
		person.position = saved[i][0]
		person.start = saved[i][1]
		person.end = saved[i][2]
		person.avoid = 0
		person.outbound = true
	await get_tree().physics_frame
	print("PASS front / side / retreat / NPC-player / NPC-NPC")
