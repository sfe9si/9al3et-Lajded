extends Control

const GOLD = Color("ffce74")
const MINT = Color("61efd4")
const INK = Color("101e2bef")
var grid = AStarGrid2D.new()
var path = PackedVector2Array()
var game
var icons = {}
var stick = preload("res://vendor/stick.gd").new()
var use_button
var expanded = false
var previous = Vector2i(-99,-99)
var destination = -1
var obstacles = []
var mobile = DisplayServer.is_touchscreen_available() or "--touch" in OS.get_cmdline_user_args()

func panel_skin(tint,radius):
	var skin = StyleBoxFlat.new()
	skin.bg_color = tint
	skin.set_corner_radius_all(radius)
	return skin

func button(id,pos,action):
	var b = Button.new()
	b.icon = icons[id]
	b.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	b.expand_icon = true
	b.position = pos
	b.size = Vector2(62,62)
	b.focus_mode = Control.FOCUS_NONE
	for state in ["normal","hover","pressed"]:
		var skin = panel_skin(INK if state == "normal" else Color("256260"),20)
		skin.set_content_margin_all(14)
		b.add_theme_stylebox_override(state,skin)
	b.pressed.connect(action)
	add_child(b)
	return b

func disc(id,diameter,where,tint):
	var d = Panel.new()
	d.name = id
	d.position = where
	d.size = Vector2.ONE*diameter
	d.pivot_offset = d.size/2
	d.mouse_filter = MOUSE_FILTER_IGNORE
	d.add_theme_stylebox_override("panel",panel_skin(Color(tint),diameter/2))
	return d

func _ready():
	game = get_parent()
	mouse_filter = MOUSE_FILTER_IGNORE
	for id in ["map","map-pin","navigation","hand","languages"]:
		var image = Image.new()
		var source = FileAccess.get_file_as_string("res://vendor/"+id+".svg")
		var error = image.load_svg_from_string(source.replace("currentColor","#ffffff"),2.0)
		assert(error==OK)
		icons[id] = ImageTexture.create_from_image(image)
	button("map",Vector2(1070,164),toggle)
	button("languages",Vector2(998,164),game.switch_language)
	use_button = button("hand",Vector2(1020,504),game.interact)
	use_button.visible = false
	stick.position = Vector2(42,414)
	stick.size = Vector2(192,192)
	stick.use_input_actions = false
	stick.mouse_filter = MOUSE_FILTER_IGNORE
	stick.clampzone_size = 64
	var base = disc("Base",192,Vector2.ZERO,"101e2b99")
	base.add_child(disc("Tip",64,Vector2(64,64),"7ef1daeb"))
	stick.add_child(base)
	stick.visible = mobile
	add_child(stick)

func toggle():
	if game.card.visible:
		return
	expanded = not expanded
	stick._reset()
	stick.visible = mobile and not expanded
	queue_redraw()

func build_grid():
	grid.region = Rect2i(-48,-1,97,41)
	grid.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	grid.update()
	var world = game.get_world_3d().direct_space_state
	var q = PhysicsShapeQueryParameters3D.new()
	q.shape = BoxShape3D.new()
	q.shape.size = Vector3(1.5,1.72,1.5)
	q.collision_mask = 1
	q.exclude = [game.player.get_rid()]
	for x in range(-48,49):
		for z in range(-1,40):
			q.transform = Transform3D(Basis.IDENTITY,Vector3(x,0.91,z))
			if not world.intersect_shape(q,1).is_empty():
				grid.set_point_solid(Vector2i(x,z))
				obstacles.append(Vector2(x,z))

func nearest(v):
	var cell = Vector2i(v.round())
	var best = INF
	var answer = cell
	for dx in range(-3,4):
		for dz in range(-3,4):
			var n = cell+Vector2i(dx,dz)
			if grid.is_in_boundsv(n) and not grid.is_point_solid(n):
				var dist = v.distance_squared_to(Vector2(n))
				if dist<best:
					answer = n
					best = dist
	return answer

func flat(p):
	return Vector2(p.x,p.z)

func update_path():
	if grid.region.size.x==0:
		build_grid()
	var pos = flat(game.player.position)
	var cell = Vector2i(pos.round())
	var goal = game.TARGET[game.current.id]
	if cell!=previous or goal!=destination:
		previous = cell
		destination = goal
		path = grid.get_point_path(nearest(pos),nearest(flat(game.point(goal))))
	use_button.visible = not expanded and game.distance()<2.6
	queue_redraw()

func _draw():
	if destination<0:
		return
	var k = 9.6 if expanded else 2.72
	var origin = Vector2(576,316) if expanded else Vector2(982,84)
	var center = origin-Vector2(0,19)*k
	var extent = Vector2(50,22)*k+Vector2(12,8)
	draw_style_box(panel_skin(INK,16),Rect2(origin-extent,extent*2))
	for p in obstacles:
		draw_rect(Rect2(center+(p-Vector2.ONE/2)*k,Vector2.ONE*(k+0.25)),Color("435669"))
	if path.size()>1:
		var line = PackedVector2Array()
		for p in path:
			line.append(center+p*k)
		draw_polyline(line,MINT,3,true)
	for i in range(game.places.size()):
		var p = center+flat(game.point(i))*k
		draw_circle(p,3,GOLD if i==destination else Color.WHITE)
		if expanded:
			var font = ThemeDB.fallback_font
			var label = game.places[i][0]
			var where = p+Vector2(-84,24 if i%2==0 else -30)
			draw_string_outline(font,where,label,HORIZONTAL_ALIGNMENT_CENTER,168,15,5,INK)
			draw_string(font,where,label,HORIZONTAL_ALIGNMENT_CENTER,168,15,GOLD if i==destination else Color.WHITE)
	var target = center+flat(game.point(destination))*k
	draw_texture_rect(icons["map-pin"],Rect2(target-Vector2(12,24),Vector2(24,24)),false,GOLD)
	var you = center+flat(game.player.position)*k
	draw_circle(you,11,INK)
	draw_set_transform(you,-game.player.rotation.y-PI/4)
	draw_texture_rect(icons.navigation,Rect2(-10,-10,20,20),false,MINT)
	draw_set_transform(Vector2.ZERO)
