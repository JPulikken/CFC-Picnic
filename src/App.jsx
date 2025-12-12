import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import GameSelect from './pages/GameSelect'
import MatchMember from './pages/MatchMember'
import GuessFamily from './pages/GuessFamily'
import Navbar from './components/Navbar'

export default function App(){
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="p-4 max-w-4xl mx-auto">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/games" element={<GameSelect />} />
          <Route path="/games/match-member" element={<MatchMember />} />
          <Route path="/games/guess-family" element={<GuessFamily />} />
        </Routes>
      </main>
    </div>
  )
}
