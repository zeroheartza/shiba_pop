import React, { useState, useEffect } from 'react';
import { Trophy, User } from 'lucide-react';

export default function ClickGame() {
  const [username, setUsername] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [currentImage, setCurrentImage] = useState(1);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";
  
  // Preload รูปภาพทั้ง 2 รูป
  useEffect(() => {
    const img1 = new Image();
    const img2 = new Image();
    
    let loadedCount = 0;
    const checkAllLoaded = () => {
      loadedCount++;
      if (loadedCount === 2) {
        setImagesLoaded(true);
      }
    };
    
    img1.onload = checkAllLoaded;
    img2.onload = checkAllLoaded;
    img1.onerror = checkAllLoaded; // ถ้าโหลดไม่สำเร็จก็ให้ดำเนินการต่อ
    img2.onerror = checkAllLoaded;
    
    img1.src = "/images/image1.png";
    img2.src = "/images/image2.png";
  }, []);
  
  // โหลดข้อมูลเมื่อเริ่มเกม
  useEffect(() => {
    if (isPlaying) {
      loadGameData();
    }
  }, [isPlaying]);

  const loadGameData = async () => {
    try {
      // โหลดคะแนนของผู้เล่น
      const scoreRes = await fetch(`${API_BASE_URL}/score/${username}`);
      if (scoreRes.ok) {
        const data = await scoreRes.json();
        setScore(data.score || 0);
      }

      // โหลด leaderboard
      const leaderRes = await fetch(`${API_BASE_URL}/leaderboard`);
      if (leaderRes.ok) {
        const data = await leaderRes.json();
        setLeaderboard(data.top10 || []);
      }
    } catch (error) {
      console.error('Error loading game data:', error);
      // ใช้ข้อมูลตัวอย่างถ้า API ไม่พร้อม
      setLeaderboard([
        { username: 'Player1', score: 1250 },
        { username: 'Player2', score: 980 },
        { username: 'Player3', score: 750 },
      ]);
    }
  };

  const handleStartGame = () => {
    if (username.trim()) {
      setIsPlaying(true);
    }
  };

  const handleMouseDown = () => {
    // เปลี่ยนรูปตอนกด
    setIsFlashing(true);
    setCurrentImage(2);
  };

  const handleMouseUp = async () => {
    // กลับมาเป็นรูปเดิมตอนปล่อย
    setIsFlashing(false);
    setCurrentImage(1);

    try {
      // เรียก API เพื่ออัพเดทคะแนน
      const response = await fetch(`${API_BASE_URL}/increment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          increment: 1
        })
      });

      if (response.ok) {
        const data = await response.json();
        setScore(data.sum || score + 1);
        
        // อัพเดท leaderboard
        await loadGameData();
      } else {
        // ถ้า API ไม่พร้อม ให้เพิ่มคะแนนเองใน memory
        setScore(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error calling API:', error);
      // ถ้า API error ให้เพิ่มคะแนนเองใน memory
      setScore(prev => prev + 1);
    }
  };

  if (!isPlaying) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-blue-600 mb-2">เกมคลิกสะสมคะแนน</h1>
            <p className="text-gray-600">กรอกชื่อเพื่อเริ่มเล่น</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ชื่อผู้เล่น
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 border-2 border-blue-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="ใส่ชื่อของคุณ"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && username.trim()) {
                    setIsPlaying(true);
                  }
                }}
              />
            </div>
            
            <button
              onClick={handleStartGame}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-lg transition-colors shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              เริ่มเล่น
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 p-4">
      {/* Score และ Leaderboard */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="bg-white/90 backdrop-blur rounded-2xl shadow-xl p-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* คะแนนของผู้เล่น */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <User className="w-6 h-6 text-blue-600" />
                <h2 className="text-xl font-bold text-gray-800">{username}</h2>
              </div>
              <div className="text-4xl font-bold text-blue-600">{score.toLocaleString()}</div>
              <div className="text-sm text-gray-600">คะแนน</div>
            </div>

            {/* Top 10 */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <h3 className="font-bold text-gray-800">TOP 10</h3>
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {leaderboard.map((player, index) => (
                  <div
                    key={index}
                    className={`flex justify-between items-center p-2 rounded ${
                      player.username === username ? 'bg-blue-100' : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-600 w-6">#{index + 1}</span>
                      <span className="text-sm">{player.username}</span>
                    </div>
                    <span className="font-bold text-blue-600">{player.score?.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* พื้นที่เล่นเกม */}
      <div className="max-w-2xl mx-auto">
        <div className="bg-white/80 backdrop-blur rounded-3xl shadow-2xl p-8 flex items-center justify-center min-h-[500px]">
          <button
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => {
              // ถ้าลากเมาส์ออกนอกปุ่มตอนกดค้าง ให้กลับมาเป็นรูปเดิม
              setIsFlashing(false);
              setCurrentImage(1);
            }}
            className="focus:outline-none transform transition-transform hover:scale-105 active:scale-95"
          >
            <div className={`transition-opacity duration-150 ${isFlashing ? 'opacity-70' : 'opacity-100'}`}>
              {currentImage === 1 ? (
                <img 
                  src="/images/image1.png" 
                  alt="Click me" 
                  className="w-64 h-64 object-cover rounded-full shadow-2xl"
                />
              ) : (
                <img 
                  src="/images/image2.png" 
                  alt="Click me" 
                  className="w-64 h-64 object-cover rounded-full shadow-2xl"
                />
              )}
            </div>
          </button>
        </div>
        
        <div className="text-center mt-6 text-white">
          <p className="text-lg font-semibold">คลิกที่รูปภาพเพื่อสะสมคะแนน!</p>
        </div>
      </div>
    </div>
  );
}