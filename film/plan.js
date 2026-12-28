// OpenHiggsfield deploy/story/films.mjs, MIT. See film/NOTICE.txt.
function validateFilmPlan(input){
 if(!input||typeof input.title!=='string'||!input.title.trim()||input.title.length>120||typeof input.voice!=='string'||!input.voice.trim()||input.voice.length>300||!Array.isArray(input.scenes)||input.scenes.length!==6)throw Error('Add a title, voice direction and exactly six scenes.');
 return {title:input.title.trim(),voice:input.voice.trim(),scenes:input.scenes.map((s,i)=>{
  if(s.duration!==10||typeof s.action!=='string'||s.action.trim().length<10||s.action.length>1200||typeof s.narration!=='string'||s.narration.trim().length<1||s.narration.length>350)throw Error('Scene '+(i+1)+' needs an action and a short spoken line (up to 350 characters), lasting 10 seconds.');
  return {duration:10,action:s.action.trim(),narration:s.narration.trim()};
 })};
}

// OpenHiggsfield apps/story-studio/src/lib/ease.ts
const EASE_IN_OUT = [0.77, 0, 0.175, 1];
