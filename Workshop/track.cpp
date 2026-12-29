#include <algorithm>
#include <cmath>
#include <cstddef>
#define OZZ_INCLUDE_PRIVATE_HEADER
#include "decimate.h"
struct Value {float f[4];};
struct Key {float time;int index;Value value;};
struct Adapter {
 bool quat;
 bool Decimable(const Key&) const {return true;}
 static Value identity(){return {{0,0,0,1}};}
 Key Lerp(const Key&a,const Key&b,const Key&k) const{
  Key out=k;
  float t=(k.time-a.time)/(b.time-a.time),dot=0,norm=0;
  for(int i=0;i<4;i++)dot+=a.value.f[i]*b.value.f[i];
  for(int i=0;i<4;i++){
   float v=a.value.f[i]*(1-t)+b.value.f[i]*(quat&&dot<0?-t:t);
   out.value.f[i]=v;norm+=v*v;
  }
  if(quat) for(auto &v:out.value.f)v/=sqrtf(norm);
  return out;
 }
 float Distance(const Value&a,const Value&b)const{
  float d=0,inv=0;
  for(int i=0;i<(quat?4:3);i++){
   float x=a.f[i],y=b.f[i];d+=(x-y)*(x-y);inv+=(x+y)*(x+y);
  }
  return sqrtf(quat?std::min(d,inv):d);
 }
};
extern "C" int compact(int n,int dim,float*time,float*data,int*indices){
 std::vector<Key> keys;
 for(int i=0;i<n;i++){
  Key k={time[i],i,{}};std::copy_n(data+dim*i,dim,k.value.f);keys.push_back(k);
 }
 auto keep=ozz::animation::offline::Decimate(keys,Adapter{dim==4},dim==4?.00037f:.00026f);
 int count=0;
 for(auto& k:keep)indices[count++]=k.index;
 if(!count)indices[count++]=0;
 if(indices[count-1]!=n-1)indices[count++]=n-1;
 return count;
}
