extends Node3D

const TARGET = {"intro":7,"witness":4,"mechanic":2,"public":6,"private":5,"fix":3}
var assets = {}
var places
var story
var current
var player = CharacterBody3D.new()
var camera = Camera3D.new()
var hud = Label.new()
var card = VBoxContainer.new()
var message = Label.new()
var marker = Label3D.new()
var language = 0
var paid = false
var voice = AudioStreamPlayer.new()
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
	for key in ["awning","awningRed","bench","agave","oranges","post","lantern","toolbox"]:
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
		prop("post",Vector3(x,0,21)).create_trimesh_collision()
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
	hitbox(player,Vector3(0.6,1.8,0.6))
	player.position = point(7)+Vector3(0,0.91,5)
	player.add_child(camera)
	camera.position.y = 0.7
	build()
	add_child(marker)
	marker.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	marker.modulate = Color("ffe171")
	marker.text = "◆"
	marker.pixel_size = 0.016
	add_child(hud)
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
	card.add_child(message)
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

func _unhandled_input(event):
	if event is InputEventMouseMotion and event.button_mask & MOUSE_BUTTON_MASK_LEFT and not card.visible:
		player.rotate_y(-event.relative.x*0.005)
		camera.rotation.x = clamp(camera.rotation.x-event.relative.y*0.004,-1.1,1.1)
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_TAB:
			language = 1-language
			if card.visible:
				talk()
		if event.keycode == KEY_E and distance()<2.6 and not card.visible:
			talk()
		if card.visible and event.keycode in [KEY_1,KEY_2] and event.keycode-KEY_1 < card.get_child_count()-2:
			choose(event.keycode-KEY_1)

func talk():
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
	voice.stop()
	card.hide()
	card.get_parent().hide()
	current = current.choices[i][1] if current.choices else story

func _physics_process(dt):
	var p = point(TARGET[current.id])
	marker.position = p+Vector3.UP*2.6
	marker.visible = not card.visible
	var delta_pos = player.to_local(p)
	var angle = rad_to_deg(atan2(delta_pos.x,-delta_pos.z))
	var direction = "↑" if abs(angle)<12 else ("→" if angle>0 else "←")
	hud.text = "9al3et Lajded    /    DERNIER APPEL    /    %d DT\n%s  %s   %d m   %s\nZQSD · WASD    /    ← →    /    Tab FR ع" % [32 if paid else 0,direction,places[TARGET[current.id]][0],round(distance())," [E]" if distance()<2.6 else ""]
	if card.visible:
		return
	player.rotate_y((int(Input.is_key_pressed(KEY_LEFT))-int(Input.is_key_pressed(KEY_RIGHT)))*dt*2.2)
	var move = Vector3(int(Input.is_key_pressed(KEY_D))-int(Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_Q)),0,int(Input.is_key_pressed(KEY_S))-int(Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_Z)))
	player.velocity = player.basis*move.normalized()*5.0+Vector3.DOWN*2
	player.move_and_slide()

func test():
	await get_tree().physics_frame
	assert(player.test_move(player.transform,Vector3.DOWN))
	assert(player.test_move(player.transform,Vector3(0,0,-6)))
	var start = player.position
	var forward = InputEventKey.new()
	forward.keycode = KEY_W
	forward.pressed = true
	Input.parse_input_event(forward)
	for step in range(10):
		await get_tree().physics_frame
	forward.pressed = false
	Input.parse_input_event(forward)
	assert(player.position.z < start.z-0.3)
	for a in [0,1]:
		for b in [0,1]:
			language = b
			for option in [a,b,0]:
				player.position = point(TARGET[current.id])+Vector3(0,0.91,1.5)
				assert(distance()<2.6)
				talk()
				assert(card.is_visible_in_tree())
				choose(option)
			assert(current.id=="intro" and paid)
	print("PASS 4 paths / ground / phone")
	get_tree().quit()
