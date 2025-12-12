import React from 'react'
import { Link } from 'react-router-dom'

export default function GameSelect(){
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Link to="/games/match-member" className="p-6 bg-white rounded shadow hover:shadow-lg">
        <h3 className="text-xl font-semibold">Match the Member</h3>
        <p className="text-slate-600 mt-2">Identify a person from an obscured photo — scoring favors quick correct guesses.</p>
      </Link>

      <Link to="/games/guess-family" className="p-6 bg-white rounded shadow hover:shadow-lg">
        <h3 className="text-xl font-semibold">Guess the Family</h3>
        <p className="text-slate-600 mt-2">Group displayed members into their family units. Great for team play.</p>
      </Link>
    </div>
  )
}
