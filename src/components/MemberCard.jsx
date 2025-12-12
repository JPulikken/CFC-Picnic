import React from 'react'

export default function MemberCard({ member, onClick, masked=false }){
  // masked: if true, apply blur to image to simulate difficulty
  return (
    <div className="bg-white rounded shadow p-3 flex flex-col items-center gap-3">
      <div className={`w-36 h-36 rounded overflow-hidden ${masked ? 'filter blur-sm scale-105' : ''}`}>
        <img src={member.img} alt={member.name} className="w-full h-full object-cover" />
      </div>
      <div className="text-center">
        <button onClick={() => onClick(member)} className="btn bg-indigo-50">{member.name}</button>
      </div>
    </div>
  )
}
