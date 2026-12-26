"""Fetch selected source trees without executing upstream build scripts."""
import argparse,json,re,subprocess
from pathlib import Path
base=Path(__file__).resolve().parent
rows={n:(repo,sha) for n,repo,sha,_ in json.loads((base/'sources.json').read_text())}
trees={n:dirs for n,dirs,_ in json.loads((base/'trees.json').read_text())}
parser=argparse.ArgumentParser()
parser.add_argument('ids',nargs='+',type=int,choices=rows)
parser.add_argument('--folder',help='Top-level directory for sparse checkout')
parser.add_argument('--plan',action='store_true')
args=parser.parse_args()
for n in args.ids:
 repo,sha=rows[n]
 if not re.fullmatch(r'[\w.-]+/[\w.-]+',repo) or not re.fullmatch('[a-f0-9]{40}',sha):raise ValueError(repo)
 dest=base/'checkouts'/str(n)
 if args.folder and args.folder not in trees[n]:parser.error('Available folders '+str(trees[n]))
 print(n,repo,sha,args.folder or '/')
 if args.plan:continue
 dest.mkdir(parents=True,exist_ok=False)
 def git(*args):return subprocess.check_output(['git',*args],cwd=dest,text=True).strip()
 git('init','-q')
 git('remote','add','origin','https://github.com/'+repo+'.git')
 git('fetch','--depth=1','--filter=blob:none','origin',sha)
 if args.folder:git('sparse-checkout','set','--cone','--',args.folder)
 git('checkout','--detach','FETCH_HEAD')
 if git('rev-parse','HEAD')!=sha:raise RuntimeError(repo)
