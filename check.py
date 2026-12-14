"""Independent exact-rational allocation and KKT oracle."""
from fractions import Fraction as Q
from pathlib import Path
import json,itertools
ROOT=Path(__file__).resolve().parent

def allocation(beta,k,M):
    b=list(map(lambda x:abs(Q(x)),beta));M=Q(str(M))
    if max(b)>M or sum(b)>k*M:return None
    positive=sorted([x for x in b if x],reverse=True)
    if len(positive)<=k:z=[Q(int(x>0)) for x in b]
    else:
        for m in range(k):
            tau=sum(positive[m:])/Q(k-m)
            if (m==0 or positive[m-1]>=tau) and positive[m]<=tau:break
        else:raise AssertionError('No saturation set')
        z=[min(Q(1),x/tau) for x in b]
        assert tau<=M
        for x,w in zip(b,z):
            if 0<w<1:assert x*x/(w*w)==tau*tau
            elif w==1:assert x*x>=tau*tau
    assert sum(z)<=k and all(0<=w<=1 and x<=M*w for x,w in zip(b,z))
    return sum(x*x/w if w else Q(0) for x,w in zip(b,z))/2,z

def main():
    rows=json.loads((ROOT/'results/cases.json').read_text());grid=list(itertools.product(itertools.product([-2,-1,0,1,2],repeat=4),[1,2,3,4],[.5,1,2]));assert len(rows)==len(grid)==7500
    maximum=0;certificates=[]
    for row,(beta,k,M) in zip(rows,grid):
        assert row['beta']==list(beta) and row['k']==k and row['M']==M
        got=allocation(beta,k,M)
        assert (got is not None)==(row['checked']['status']=='feasible')
        assert row['checked']['box_valid']==(max(map(abs,beta))<=M)
        assert row['checked']['budget_valid']==(sum(map(abs,beta))<=k*M)
        if got is not None:
            value,z=got;error=abs(float(value)-row['checked']['value']);maximum=max(maximum,error);assert error<1e-12
            assert row['raw_value']==row['checked']['value']
            certificates.append({'id':row['id'],'value':str(value),'allocation':[str(w) for w in z]})
        else:assert row['checked']['value'] is None
    summary=json.loads((ROOT/'results/summary.json').read_text());assert summary['feasible']==len(certificates) and summary['infeasible_raw_finite']==7500-len(certificates) and summary['infeasible_checked_finite']==0
    print(f'Independent rational allocation/KKT oracle: {len(certificates)} feasible cases, max error{maximum}; all7500 domain contracts pass.')
    return certificates
if __name__=='__main__':main()
