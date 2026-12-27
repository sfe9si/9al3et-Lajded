extends Button

var viewport = SubViewport.new()
var cassette: Node3D
var preview: Texture2D
var inspecting = false

func _ready():
	custom_minimum_size = Vector2(192,120)
	expand_icon = true
	icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	focus_mode = Control.FOCUS_NONE
	var image = Image.new()
	var ok = image.load_png_from_buffer(FileAccess.get_file_as_bytes("res://rim.png"))
	assert(ok==OK)
	var detail = AtlasTexture.new()
	detail.atlas = ImageTexture.create_from_image(image)
	detail.region = Rect2(58,36,140,88)
	preview = detail
	viewport.size = Vector2i(512,320)
	viewport.own_world_3d = true
	viewport.transparent_bg = true
	add_child(viewport)
	var doc = GLTFDocument.new()
	var state = GLTFState.new()
	var packed = FileAccess.get_file_as_bytes("res://rim.bytes")
	var result = doc.append_from_buffer(packed.decompress_dynamic(300000,FileAccess.COMPRESSION_GZIP),"",state)
	if result!=OK:
		push_error("Cassette GLB unavailable")
		hide()
		return
	cassette = doc.generate_scene(state)
	viewport.add_child(cassette)
	cassette.scale = Vector3.ONE*0.01
	var cam = Camera3D.new()
	viewport.add_child(cam)
	cam.position.z = 1.5
	cam.fov = 34
	cam.current = true
	for angle in [-30,145]:
		var light = DirectionalLight3D.new()
		viewport.add_child(light)
		light.rotation_degrees = Vector3(-30,angle,0)
		light.light_energy = 1.35
	pressed.connect(func(): display(not inspecting))
	visibility_changed.connect(func():
		if not is_visible_in_tree():
			display(false))
	display(false)

func display(active):
	inspecting = active
	viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS if active else SubViewport.UPDATE_DISABLED
	icon = viewport.get_texture() if active else preview
	if cassette:
		cassette.rotation = Vector3(PI/2,0,-0.08)
	set_process(active)

func _process(dt):
	cassette.rotate_y(dt*0.85)
