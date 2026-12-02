import { useEffect, useState, useCallback } from 'react';
import './App.css';
import Home from './pages/Home';
import Education from './pages/Education';
import Jobs from './pages/Jobs';
import Profile from './pages/Profile';
import Counseling from './pages/Counseling';
import ChatWidget from './components/ChatWidget';
import { Home as HomeIcon, GraduationCap, Briefcase, User, Link2, MessageCircle, Minus, Plus } from 'lucide-react';

type FontLevel = 0 | 1 | 2;
const FONT_SIZES: Record<FontLevel, string> = { 0: '16px', 1: '18px', 2: '20px' };

// 메뉴마다 실제 웹주소(경로)를 갖도록 하는 아주 가벼운 라우팅입니다.
// (검색엔진이 "일자리", "교육" 페이지를 각각 따로 인식할 수 있게 해줍니다)
const TAB_PATHS: Record<string, string> = {
  home: '/',
  jobs: '/jobs',
  education: '/education',
  counseling: '/counseling',
  profile: '/profile',
};

const TAB_TITLES: Record<string, string> = {
  home: '커리어 브릿지 | 중장년 재취업 지원 플랫폼',
  jobs: '일자리 찾기 | 커리어 브릿지',
  education: '맞춤 교육·훈련 과정 | 커리어 브릿지',
  counseling: '1:1 상담지원 신청 | 커리어 브릿지',
  profile: '내 커리어 프로필 | 커리어 브릿지',
};

function pathToTab(pathname: string): string {
  const entry = Object.entries(TAB_PATHS).find(([, path]) => path === pathname);
  return entry ? entry[0] : 'home';
}

function App() {
  const [activeTab, setActiveTabState] = useState<string>(() => pathToTab(window.location.pathname));
  const [fontLevel, setFontLevel] = useState<FontLevel>(0);
  const [visitorCount, setVisitorCount] = useState<number | null>(null);

  // 방문자 수 카운팅: 화면이 처음 열릴 때(새로고침 포함) 딱 한 번만 서버에
  // "방문 1회 늘려주세요" 라고 알리고, 늘어난 총 방문자 수를 받아옵니다.
  // (메뉴를 클릭해서 이동하는 건 새로고침이 아니라서 다시 세지 않습니다)
  useEffect(() => {
    fetch('/api/visit')
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.count === 'number') setVisitorCount(data.count);
      })
      .catch(() => {
        // 방문자 수를 못 가져와도 화면 이용에는 문제 없도록 조용히 넘어갑니다.
      });
  }, []);

  // 글자 크기 조절: 시니어 사용자를 위해 화면 전체 글자 크기를 3단계로 조절합니다.
  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SIZES[fontLevel];
  }, [fontLevel]);

  // 탭이 바뀔 때마다 주소창 URL과 브라우저 탭 제목도 함께 바꿔줍니다.
  useEffect(() => {
    document.title = TAB_TITLES[activeTab] || TAB_TITLES.home;
  }, [activeTab]);

  // 뒤로가기/앞으로가기 버튼을 눌렀을 때도 화면이 맞춰서 바뀌도록 합니다.
  useEffect(() => {
    const handlePopState = () => setActiveTabState(pathToTab(window.location.pathname));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const setActiveTab = useCallback((tab: string) => {
    setActiveTabState(tab);
    const path = TAB_PATHS[tab] || '/';
    // file:// 로 연 로컬 미리보기 파일에서는 주소 형식이 달라 pushState가
    // 오류를 낼 수 있어, 실제 배포된 사이트(http/https)에서만 주소를 바꿉니다.
    if (window.location.protocol !== 'file:' && window.location.pathname !== path) {
      try {
        window.history.pushState(null, '', path);
      } catch {
        // 미리보기 등 예외적인 환경에서는 조용히 건너뜁니다.
      }
    }
    window.scrollTo(0, 0);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Home setActiveTab={setActiveTab} />;
      case 'education':
        return <Education />;
      case 'jobs':
        return <Jobs />;
      case 'counseling':
        return <Counseling />;
      case 'profile':
        return <Profile />;
      default:
        return <Home setActiveTab={setActiveTab} />;
    }
  };

  return (
    <>
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="container navbar-container">
          <div className="logo" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('home')}>
            <Link2 className="logo-icon" />
            <span>커리어 브릿지</span>
          </div>

          <div className="nav-links">
            <button
              className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
              onClick={() => setActiveTab('home')}
            >
              <HomeIcon size={18} />
              <span>홈</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'jobs' ? 'active' : ''}`}
              onClick={() => setActiveTab('jobs')}
            >
              <Briefcase size={18} />
              <span>일자리</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'education' ? 'active' : ''}`}
              onClick={() => setActiveTab('education')}
            >
              <GraduationCap size={18} />
              <span>교육</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'counseling' ? 'active' : ''}`}
              onClick={() => setActiveTab('counseling')}
            >
              <MessageCircle size={18} />
              <span>상담지원</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <User size={18} />
              <span>프로필</span>
            </button>
          </div>

          {/* 글자 크기 조절 버튼: 눈이 편하도록 화면 글자를 크게/작게 조절할 수 있습니다 */}
          <div className="font-size-control" role="group" aria-label="글자 크기 조절">
            <button
              className="font-size-btn"
              onClick={() => setFontLevel((prev) => (prev > 0 ? ((prev - 1) as FontLevel) : prev))}
              disabled={fontLevel === 0}
              aria-label="글자 작게"
            >
              <Minus size={14} />
            </button>
            <span className="font-size-label">가</span>
            <button
              className="font-size-btn"
              onClick={() => setFontLevel((prev) => (prev < 2 ? ((prev + 1) as FontLevel) : prev))}
              disabled={fontLevel === 2}
              aria-label="글자 크게"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main style={{ flexGrow: 1 }}>
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-logo">커리어 브릿지 (Career Bridge)</div>
          <p style={{ marginBottom: '10px', fontSize: '0.85rem' }}>인생 2막, 새로운 시작과 도전을 위한 중장년 전문 커리어 매칭 시스템</p>
          <p style={{ fontSize: '0.75rem' }}>© {new Date().getFullYear()} Career Bridge. All rights reserved.</p>
          {visitorCount !== null && (
            <p style={{ fontSize: '0.75rem', marginTop: '6px', opacity: 0.8 }}>
              누적 방문자 수: {visitorCount.toLocaleString()}명
            </p>
          )}
        </div>
      </footer>

      {/* AI 질문창: 모든 화면에서 오른쪽 아래에 떠 있습니다 */}
      <ChatWidget />
    </>
  );
}

export default App;
