import React from 'react';
export default function BrandLogo(){
  return (<span style={{display:'inline-flex',alignItems:'center',gap:8}}>
    <svg width="34" height="34" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#5B21B6"/><polygon points="20,7 31,13 20,19 9,13" fill="#F59E0B"/><polygon points="9,13 20,19 20,31 9,25" fill="#fff"/><polygon points="31,13 20,19 20,31 31,25" fill="#DDD6FE"/></svg>
    <span style={{lineHeight:1.05}}><b style={{fontSize:19,fontFamily:'Outfit'}}><span style={{color:'#1E1B4B'}}>EQUIP</span><span style={{color:'#EA580C'}}>MALL</span></b><div style={{fontSize:8,color:'#4F46E5',fontWeight:700}}>HORIZONXPERT ECOSYSTEM</div></span>
  </span>);
}
