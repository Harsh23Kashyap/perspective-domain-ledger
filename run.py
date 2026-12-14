import ast,itertools,json,pathlib,numpy as np
ROOT=pathlib.Path(__file__).resolve().parent

def source_value():
    p=ROOT/'sources/upstream/src/okglm/prox_operators.py';tree=ast.parse(p.read_text());names={'compute_fenchel_kyFan_l2Norm_squared','compute_fenchel_kyFan_HuberLoss'}
    ns={'np':np};exec(compile(ast.Module(body=[n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name in names],type_ignores=[]),str(p),'exec'),ns)
    return ns['compute_fenchel_kyFan_HuberLoss']

def checked(vector,k,M,fn):
    box=max(abs(x) for x in vector)<=M;budget=sum(abs(x) for x in vector)<=k*M
    if not box or not budget:return {'status':'infeasible','value':None,'box_valid':box,'budget_valid':budget}
    return {'status':'feasible','value':float(fn(np.array(vector,dtype=float),k,M)),'box_valid':box,'budget_valid':budget}

def main():
    fn=source_value();rows=[]
    for beta,k,M in itertools.product(itertools.product([-2,-1,0,1,2],repeat=4),[1,2,3,4],[.5,1,2]):
        raw=float(fn(np.array(beta,dtype=float),k,M));rows.append({'id':len(rows),'beta':list(beta),'k':k,'M':M,'raw_value':raw,'checked':checked(beta,k,M,fn)})
    summary={'cases':len(rows),'feasible':sum(r['checked']['status']=='feasible' for r in rows),'infeasible_raw_finite':sum(r['checked']['status']=='infeasible' and bool(np.isfinite(r['raw_value'])) for r in rows),'infeasible_checked_finite':sum(r['checked']['status']=='infeasible' and r['checked']['value'] is not None for r in rows),'feasible_unchanged':sum(r['checked']['status']=='feasible' and r['checked']['value']==r['raw_value'] for r in rows),'scope':'External arbitrary coefficient inputs; no solver or predictive performance claim.'}
    (ROOT/'results').mkdir(exist_ok=True);(ROOT/'results/cases.json').write_text(json.dumps(rows,separators=(',',':'))+'\n');(ROOT/'results/summary.json').write_text(json.dumps(summary,indent=2)+'\n');print(json.dumps(summary,indent=2))
if __name__=='__main__':main()
