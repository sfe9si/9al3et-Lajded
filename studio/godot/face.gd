extends Control

var frames = []
var audio
var cursor = 0

func _ready():
	custom_minimum_size.y = 110

func _process(_dt):
	if visible and audio and frames:
		var t = audio.get_playback_position()
		if frames[cursor][0]>t:
			cursor = 0
		while cursor+1<frames.size() and frames[cursor+1][0]<=t:
			cursor += 1
		queue_redraw()

func _draw():
	if not frames:
		return
	var f = frames[cursor]
	var c = Vector2(size.x/2,54)
	draw_circle(c,50,Color("28212c"))
	draw_circle(c+Vector2(0,6),41,Color("c68865"))
	for i in [0,1]:
		var eye = c+Vector2(30*i-15,-1)
		draw_line(eye,eye+Vector2.DOWN*(1-f[i+2])*6,Color("281f23"),5)
	draw_rect(Rect2(c+Vector2(-10,20),Vector2(20,2+f[1]*14)),Color("672531"))
