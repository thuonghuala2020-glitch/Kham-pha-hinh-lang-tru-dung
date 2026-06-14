import React, { useState, useEffect, useRef } from 'react';
import { PrismType, DisplayOptions } from './types';
import PrismVisualizer from './components/PrismVisualizer';
import TeacherGuide from './components/TeacherGuide';
import { 
  Triangle, 
  Square, 
  Rotate3d, 
  RotateCcw, 
  BookOpen, 
  Sparkles, 
  Compass, 
  Sliders, 
  Eye, 
  EyeOff, 
  Maximize, 
  Minimize,
  CheckCircle,
  TrendingUp,
  School,
  ChevronRight
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<PrismType>(PrismType.TRIANGULAR);
  const [foldFactor, setFoldFactor] = useState<number>(0); // 0 (fully folded) to 1 (fully unfolded net)
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(true);
  const [rotationX, setRotationX] = useState<number>(-12);
  const [rotationY, setRotationY] = useState<number>(35);
  const [showGuide, setShowGuide] = useState<boolean>(true);

  // Element visibility filters in displayOptions
  const [options, setOptions] = useState<DisplayOptions>({
    showVertices: true,
    showBaseEdges: true,
    showLateralEdges: true,
    showBaseFaces: true,
    showLateralFaces: true,
  });

  // Hot Highlight State (triggered by hovering on elements or direct click in teacher's guide)
  const [highlightedElement, setHighlightedElement] = useState<{ type: 'vertex' | 'edge' | 'face'; id: string } | null>(null);

  const foldAnimRef = useRef<number | null>(null);

  // 1. Auto rotation loop
  useEffect(() => {
    if (!isAutoRotating) return;
    let animId: number;
    const tick = () => {
      setRotationY((prev) => (prev + 0.35) % 360);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isAutoRotating]);

  // 2. Smooth fold animation handler (ease-in-out quadratic transition)
  const startFoldTransition = (targetVal: number) => {
    setIsAutoRotating(false); // turn off spin while folding to focus eyes
    const duration = 2000; // 2 seconds
    const startTime = performance.now();
    const startVal = foldFactor;

    const run = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Quadratic Ease-in-out
      const ease = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      const nextVal = startVal + (targetVal - startVal) * ease;
      setFoldFactor(nextVal);

      if (progress < 1) {
        foldAnimRef.current = requestAnimationFrame(run);
      }
    };

    if (foldAnimRef.current) {
      cancelAnimationFrame(foldAnimRef.current);
    }
    foldAnimRef.current = requestAnimationFrame(run);
  };

  // Switch tabs cleanly, reset folds & rotation Y to default clean state
  const handleTabChange = (tab: PrismType) => {
    setActiveTab(tab);
    setFoldFactor(0); // auto fold
    setRotationX(-12);
    setRotationY(35);
    setHighlightedElement(null);
  };

  const resetAll = () => {
    setFoldFactor(0);
    setIsAutoRotating(true);
    setRotationX(-12);
    setRotationY(35);
    setHighlightedElement(null);
    setOptions({
      showVertices: true,
      showBaseEdges: true,
      showLateralEdges: true,
      showBaseFaces: true,
      showLateralFaces: true,
    });
  };

  // Custom action triggers on teacher click in the prompts guide
  const handleTeacherAction = (actionType: string, param?: any) => {
    if (actionType === 'highlight') {
      setHighlightedElement(param);
    } else if (actionType === 'highlight_clear') {
      setHighlightedElement(null);
    } else if (actionType === 'unfold') {
      startFoldTransition(1);
    } else if (actionType === 'fold') {
      startFoldTransition(0);
    } else if (actionType === 'auto_rotate') {
      setIsAutoRotating((prev) => !prev);
    } else if (actionType === 'reset') {
      resetAll();
    }
  };

  return (
    <div id="school-classroom-viewport" className="min-h-screen bg-slate-50 text-slate-800 pb-16 font-sans tracking-tight">
      
      {/* Sleek Design Header Section */}
      <header id="classroom-top-header" className="h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between shadow-xs z-10 sticky top-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-100 shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">Khám phá Hình Lăng Trụ Đứng</h1>
            <p className="text-xs md:text-sm text-slate-500 font-medium uppercase tracking-wider">Học liệu trực quan Toán lớp 6 • Trình diễn 3D sinh động</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl text-xs font-bold border border-indigo-100 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
            Chế độ giảng dạy máy chiếu
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8 space-y-8">
        
        {/* Navigation & Prism Switching Tabs */}
        <div id="shape-selection-bar" className="flex flex-col lg:flex-row gap-4 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm justify-between items-stretch">
          <div className="flex flex-col md:flex-row gap-2.5 grow">
            {/* Triangular Prism Tab */}
            <button
              id="tab-triangular-btn"
              onClick={() => handleTabChange(PrismType.TRIANGULAR)}
              className={`flex-1 md:flex-initial flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl font-bold text-sm md:text-base border transition-all duration-200 active:scale-95 cursor-pointer ${
                activeTab === PrismType.TRIANGULAR
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <Triangle className="h-4.5 w-4.5 fill-current shrink-0" />
              <span>Tam giác</span>
            </button>

            {/* Quadrangular Prism Tab */}
            <button
              id="tab-quadrangular-btn"
              onClick={() => handleTabChange(PrismType.QUADRANGULAR)}
              className={`flex-1 md:flex-initial flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl font-bold text-sm md:text-base border transition-all duration-200 active:scale-95 cursor-pointer ${
                activeTab === PrismType.QUADRANGULAR
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <Square className="h-4.5 w-4.5 fill-current shrink-0" />
              <span>Tứ giác</span>
            </button>

            {/* Comparative Mode Tab */}
            <button
              id="tab-comparison-btn"
              onClick={() => handleTabChange(PrismType.COMPARISON)}
              className={`flex-1 md:flex-initial flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl font-bold text-sm md:text-base border transition-all duration-200 active:scale-95 cursor-pointer ${
                activeTab === PrismType.COMPARISON
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <Rotate3d className="h-4.5 w-4.5 shrink-0" />
              <span>So sánh song song cả hai</span>
            </button>
          </div>

          <button
            id="global-reset-btn"
            onClick={resetAll}
            className="px-6 py-3.5 bg-slate-100 hover:bg-slate-250 hover:text-slate-900 active:scale-95 text-slate-700 font-bold rounded-xl border border-slate-200/90 flex items-center justify-center gap-2 transition-all cursor-pointer text-sm"
          >
            <RotateCcw className="h-4 w-4 text-slate-500 shrink-0" />
            <span>Đóng hình & Đặt lại hết</span>
          </button>
        </div>

        {/* Primary Interactive Module: Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Visualizer Area Cover */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
            
            {/* Visual Canvas Panel */}
            <div className="bg-white rounded-2xl border border-slate-250/90 shadow-sm p-4 sm:p-6 w-full">
              <div className="flex justify-between items-center mb-4">
                <span className="font-sans text-xs uppercase tracking-wider text-slate-450 font-bold flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-slate-400" />
                  Khu vực trình chiếu mô phỏng không gian 3D
                </span>
                
                <div className="flex gap-2">
                  {/* Visualizer Status Indicator Tags */}
                  <span className="text-[10px] sm:text-xs font-bold px-3 py-1 bg-sky-50 text-sky-700 border border-sky-200 rounded-full">
                    Góc xoay Y: {Math.round(rotationY)}°
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full">
                    Khai triển: {Math.round(foldFactor * 100)}%
                  </span>
                </div>
              </div>

              {/* Side by side rendering for comparison or single prism view */}
              {activeTab === PrismType.COMPARISON ? (
                <div id="side-by-side-comparison-visualizers" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Left: Triangular */}
                  <div className="flex flex-col gap-2">
                    <h3 className="text-center font-bold text-indigo-950 text-sm md:text-base flex items-center justify-center gap-2 py-1.5 bg-slate-50 border border-slate-200/70 rounded-xl">
                      <Triangle className="h-4 w-4 text-indigo-600 fill-current" />
                      Lăng trụ Tam giác
                    </h3>
                    <PrismVisualizer
                      type={PrismType.TRIANGULAR}
                      foldFactor={foldFactor}
                      options={options}
                      rotationX={rotationX}
                      rotationY={rotationY}
                      onRotate={(rx, ry) => {
                        setRotationX(rx);
                        setRotationY(ry);
                      }}
                      highlightedElement={highlightedElement}
                      onHoverElement={setHighlightedElement}
                    />
                  </div>
                  {/* Right: Quadrangular */}
                  <div className="flex flex-col gap-2">
                    <h3 className="text-center font-bold text-indigo-950 text-sm md:text-base flex items-center justify-center gap-2 py-1.5 bg-slate-50 border border-slate-200/70 rounded-xl">
                      <Square className="h-4 w-4 text-emerald-600 fill-current" />
                      Lăng trụ Tứ giác
                    </h3>
                    <PrismVisualizer
                      type={PrismType.QUADRANGULAR}
                      foldFactor={foldFactor}
                      options={options}
                      rotationX={rotationX}
                      rotationY={rotationY}
                      onRotate={(rx, ry) => {
                        setRotationX(rx);
                        setRotationY(ry);
                      }}
                      highlightedElement={highlightedElement}
                      onHoverElement={setHighlightedElement}
                    />
                  </div>
                </div>
              ) : (
                <PrismVisualizer
                  type={activeTab as any}
                  foldFactor={foldFactor}
                  options={options}
                  rotationX={rotationX}
                  rotationY={rotationY}
                  onRotate={(rx, ry) => {
                    setRotationX(rx);
                    setRotationY(ry);
                  }}
                  highlightedElement={highlightedElement}
                  onHoverElement={setHighlightedElement}
                />
              )}

              {/* Slider for Manual Folding exploration */}
              <div id="folding-slider-section" className="mt-6 bg-slate-50/80 p-5 rounded-2xl border border-slate-200/60 font-sans">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="h-5 w-5 text-indigo-600 shrink-0" />
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm sm:text-base">Khai triển (Mở / Gập) phẳng</h4>
                      <p className="text-xs text-slate-500">Kéo trượt để mô phỏng sự biến đổi từ khối 3D sang mặt phẳng net</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono font-black text-xl text-indigo-600">
                      {Math.round(foldFactor * 100)}%
                    </span>
                    <span className="text-xs text-slate-400 block sm:inline ml-1 sm:ml-0 font-medium">
                      ({foldFactor === 0 ? 'Khối 3D hoàn chỉnh' : foldFactor === 1 ? 'Mặt phẳng net 2D' : 'Đang mở dần'})
                    </span>
                  </div>
                </div>
                
                <input
                  id="folding-manual-range-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={foldFactor}
                  onChange={(e) => {
                    if (foldAnimRef.current) cancelAnimationFrame(foldAnimRef.current);
                    setIsAutoRotating(false); // Stop auto spin when manually sliding
                    setFoldFactor(parseFloat(e.target.value));
                  }}
                  className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 transition-all focus:outline-none"
                />
                
                {/* Visual extremes label ticks */}
                <div className="flex justify-between text-[11px] text-slate-400 font-bold mt-2 px-1">
                  <span>📦 KHỐI LĂNG TRỤ 3D</span>
                  <span className="text-slate-350">📐 ĐANG BIẾN ĐỔI</span>
                  <span>📖 KHAI TRIỂN PHẲNG</span>
                </div>
              </div>
            </div>

            {/* Quick Action Button Bar */}
            <div id="quick-manipulations" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-wrap gap-4 items-center justify-between">
              <div className="flex flex-wrap gap-2.5">
                {/* Unfold Button */}
                <button
                  id="action-unfold-net-btn"
                  onClick={() => startFoldTransition(1)}
                  disabled={foldFactor === 1}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-100 active:scale-95 text-white font-bold text-sm md:text-base rounded-xl cursor-pointer transition-all flex items-center gap-2 shadow-sm border border-transparent"
                >
                  <Maximize className="h-5 w-5 shrink-0" />
                  <span>Khai triển (Mở hình)</span>
                </button>

                {/* Fold Button */}
                <button
                  id="action-fold-shape-btn"
                  onClick={() => startFoldTransition(0)}
                  disabled={foldFactor === 0}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-100 active:scale-95 text-white font-bold text-sm md:text-base rounded-xl cursor-pointer transition-all flex items-center gap-2 shadow-sm border border-transparent"
                >
                  <Minimize className="h-5 w-5 shrink-0" />
                  <span>Gập lại (Về khối 3D)</span>
                </button>
              </div>

              {/* Rotation & View Controls */}
              <div className="flex flex-wrap gap-2.5 items-center">
                {/* Auto Rotation Button */}
                <button
                  id="toggle-rotation-btn"
                  onClick={() => setIsAutoRotating((prev) => !prev)}
                  className={`px-5 py-3 rounded-xl border font-bold text-xs sm:text-sm active:scale-95 transition-all flex items-center gap-2 cursor-pointer ${
                    isAutoRotating
                      ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600 shadow-sm'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <Rotate3d className={`h-4.5 w-4.5 shrink-0 ${isAutoRotating ? 'animate-spin' : ''}`} />
                  <span>{isAutoRotating ? 'Dừng tự xoay' : 'Xoay tự động'}</span>
                </button>

                {/* View Reset Button */}
                <button
                  id="reset-angles-btn"
                  onClick={() => {
                    setRotationX(-12);
                    setRotationY(35);
                  }}
                  className="px-5 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl active:scale-95 transition-all flex items-center gap-2"
                >
                  <RotateCcw className="h-4.5 w-4.5 shrink-0" />
                  <span>Góc nhìn chuẩn</span>
                </button>
              </div>
            </div>

          </div>

          {/* Right Pillar: Controls & Details Filters Panel */}
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">
            
            {/* Display Element Toggles */}
            <div id="element-filters-card" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 w-full">
              <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-150">
                <Sliders className="h-5 w-5 text-indigo-600 shrink-0" />
                <div>
                  <h3 className="font-bold text-lg text-slate-900">Yếu tố hình lăng trụ</h3>
                  <p className="text-xs text-slate-400">Tùy chọn ẩn/hiển thị các bộ phận</p>
                </div>
              </div>

              {/* Toggles Container - Styled exactly as Sleek Interface Sidebar */}
              <div className="space-y-3">
                {/* 1. Show/Hide Vertices */}
                <div
                  id="filter-vertices-row"
                  onClick={() => setOptions((o) => ({ ...o, showVertices: !o.showVertices }))}
                  className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:border-indigo-300 transition-all hover:bg-slate-100/50"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-red-500 shadow-xs"></span>
                    <span className="font-bold text-slate-800 text-base">Đỉnh</span>
                  </span>
                  <button
                    id="toggle-vertices-icon-btn"
                    aria-label={options.showVertices ? "Ẩn đỉnh" : "Hiện đỉnh"}
                    className="cursor-pointer p-0.5"
                  >
                    {options.showVertices ? (
                      <Eye className="h-5 w-5 Skinner text-indigo-600" />
                    ) : (
                      <EyeOff className="h-5 w-5 text-slate-400" />
                    )}
                  </button>
                </div>

                {/* 2. Show/Hide Base Edges */}
                <div
                  id="filter-base-edges-row"
                  onClick={() => setOptions((o) => ({ ...o, showBaseEdges: !o.showBaseEdges }))}
                  className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:border-indigo-300 transition-all hover:bg-slate-100/50"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-blue-500 shadow-xs"></span>
                    <span className="font-bold text-slate-800 text-base">Cạnh đáy</span>
                  </span>
                  <button
                    id="toggle-base-edges-icon-btn"
                    aria-label={options.showBaseEdges ? "Ẩn cạnh đáy" : "Hiện cạnh đáy"}
                    className="cursor-pointer p-0.5"
                  >
                    {options.showBaseEdges ? (
                      <Eye className="h-5 w-5 text-indigo-600" />
                    ) : (
                      <EyeOff className="h-5 w-5 text-slate-400" />
                    )}
                  </button>
                </div>

                {/* 3. Show/Hide Lateral Edges */}
                <div
                  id="filter-lateral-edges-row"
                  onClick={() => setOptions((o) => ({ ...o, showLateralEdges: !o.showLateralEdges }))}
                  className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:border-indigo-300 transition-all hover:bg-slate-100/50"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-cyan-400 shadow-xs"></span>
                    <span className="font-bold text-slate-800 text-base">Cạnh bên</span>
                  </span>
                  <button
                    id="toggle-lateral-edges-icon-btn"
                    aria-label={options.showLateralEdges ? "Ẩn cạnh bên" : "Hiện cạnh bên"}
                    className="cursor-pointer p-0.5"
                  >
                    {options.showLateralEdges ? (
                      <Eye className="h-5 w-5 text-indigo-600" />
                    ) : (
                      <EyeOff className="h-5 w-5 text-slate-400" />
                    )}
                  </button>
                </div>

                {/* 4. Show/Hide Base Faces */}
                <div
                  id="filter-base-faces-row"
                  onClick={() => setOptions((o) => ({ ...o, showBaseFaces: !o.showBaseFaces }))}
                  className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:border-indigo-300 transition-all hover:bg-slate-100/50"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-amber-400 shadow-xs"></span>
                    <span className="font-bold text-slate-800 text-base">Mặt đáy</span>
                  </span>
                  <button
                    id="toggle-base-faces-icon-btn"
                    aria-label={options.showBaseFaces ? "Ẩn mặt đáy" : "Hiện mặt đáy"}
                    className="cursor-pointer p-0.5"
                  >
                    {options.showBaseFaces ? (
                      <Eye className="h-5 w-5 text-indigo-600" />
                    ) : (
                      <EyeOff className="h-5 w-5 text-slate-400" />
                    )}
                  </button>
                </div>

                {/* 5. Show/Hide Lateral Faces */}
                <div
                  id="filter-lateral-faces-row"
                  onClick={() => setOptions((o) => ({ ...o, showLateralFaces: !o.showLateralFaces }))}
                  className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:border-indigo-300 transition-all hover:bg-slate-100/50"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-indigo-300 shadow-xs"></span>
                    <span className="font-bold text-slate-800 text-base">Mặt bên</span>
                  </span>
                  <button
                    id="toggle-lateral-faces-icon-btn"
                    aria-label={options.showLateralFaces ? "Ẩn mặt bên" : "Hiện mặt bên"}
                    className="cursor-pointer p-0.5"
                  >
                    {options.showLateralFaces ? (
                      <Eye className="h-5 w-5 text-indigo-600" />
                    ) : (
                      <EyeOff className="h-5 w-5 text-slate-400" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Helper Cheat Sheet (Tóm tắt kiến thức) */}
            <div id="quick-properties-card" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 w-full">
              <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2 mb-4">
                <BookOpen className="h-5 w-5 text-indigo-600 shrink-0" />
                <span>Đặc điểm lăng trụ đứng</span>
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {/* Total Vertices */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/50">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Số đỉnh</span>
                  <div className="text-xl sm:text-2xl font-black text-slate-800 mt-0.5 font-mono">
                    {activeTab === PrismType.TRIANGULAR ? '6' : activeTab === PrismType.QUADRANGULAR ? '8' : '6 vs 8'}
                  </div>
                </div>

                {/* Total Edges */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/50">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Số cạnh bên</span>
                  <div className="text-xl sm:text-2xl font-black text-slate-800 mt-0.5 font-mono">
                    {activeTab === PrismType.TRIANGULAR ? '3' : activeTab === PrismType.QUADRANGULAR ? '4' : '3 vs 4'}
                  </div>
                </div>

                {/* Total Base Edges */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/50">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Số cạnh đáy</span>
                  <div className="text-xl sm:text-2xl font-black text-slate-800 mt-0.5 font-mono">
                    {activeTab === PrismType.TRIANGULAR ? '6' : activeTab === PrismType.QUADRANGULAR ? '8' : '6 | 8'}
                  </div>
                </div>

                {/* Total Faces */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/50">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Số mặt bên</span>
                  <div className="text-xl sm:text-2xl font-black text-slate-800 mt-0.5 font-mono">
                    {activeTab === PrismType.TRIANGULAR ? '3' : activeTab === PrismType.QUADRANGULAR ? '4' : '3 | 4'}
                  </div>
                </div>
              </div>

              {/* General Core Axiom checklist for schools */}
              <div id="general-prism-core-axioms" className="mt-4 border-t border-slate-100 pt-3.5 space-y-2 text-xs font-semibold text-slate-500 font-sans">
                <div className="flex items-start gap-1.5">
                  <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Các mặt bên luôn là hình chữ nhật</span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Hai mặt đáy song song và bằng nhau</span>
                </div>
                <div className="flex items-start gap-1.5">
                  <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Các cạnh bên song song và bằng nhau</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Lesson Teacher Guide Drawer panel */}
        <div id="teacher-lesson-drawer-section" className="w-full">
          <TeacherGuide
            isVisible={showGuide}
            onToggleVisible={() => setShowGuide((v) => !v)}
            onTriggerAction={handleTeacherAction}
          />
        </div>

        {/* Comprehensive Comparative Matrix Board */}
        <section id="comparative-matrix-board" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl border border-emerald-100 shrink-0">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-xl text-slate-900">Bảng so sánh chi tiết tính chất</h3>
              <p className="text-sm text-slate-400 font-medium">Đối chiếu các thuộc tính khối lăng trụ đứng cơ bản trong sách giáo khoa</p>
            </div>
          </div>

          <div id="school-prism-compare-table" className="overflow-x-auto">
            <table className="w-full text-left font-sans text-xs sm:text-sm border-collapse rounded-2xl overflow-hidden border border-slate-100">
              <thead className="bg-slate-100 text-slate-700 font-black uppercase text-[10px] sm:text-xs tracking-wider">
                <tr>
                  <th className="p-4 border-b border-slate-200">Đặc điểm hình học</th>
                  <th className="p-4 border-b border-slate-200 bg-sky-50 text-indigo-950">🔺 Lăng trụ đứng tam giác</th>
                  <th className="p-4 border-b border-slate-200 bg-emerald-50 text-emerald-950">🟦 Lăng trụ đứng tứ giác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-bold">
                <tr className="hover:bg-slate-50/50">
                  <td className="p-4 text-slate-400 font-medium font-sans uppercase text-[10px] sm:text-xs tracking-wide">Số mặt phẳng đáy</td>
                  <td className="p-4 bg-sky-50/20 font-black text-slate-800">2 đáy (Đáy dốc song song)</td>
                  <td className="p-4 bg-emerald-50/20 font-black text-slate-800">2 đáy (Đáy dốc song song)</td>
                </tr>
                <tr className="hover:bg-slate-50/50">
                  <td className="p-4 text-slate-400 font-medium font-sans uppercase text-[10px] sm:text-xs tracking-wide">Hình dạng của đáy</td>
                  <td className="p-4 bg-sky-50/20 text-indigo-900 font-black">Tam giác (3 cạnh)</td>
                  <td className="p-4 bg-emerald-50/20 text-emerald-900 font-black">Tứ giác / Hình thang / Hình vẽ 4 góc</td>
                </tr>
                <tr className="hover:bg-slate-50/50">
                  <td className="p-4 text-slate-400 font-medium font-sans uppercase text-[10px] sm:text-xs tracking-wide">Số mặt phẳng bên</td>
                  <td className="p-4 bg-sky-50/20 text-slate-800">3 mặt</td>
                  <td className="p-4 bg-emerald-50/20 text-slate-800">4 mặt</td>
                </tr>
                <tr className="hover:bg-slate-50/50">
                  <td className="p-4 text-slate-400 font-medium font-sans uppercase text-[10px] sm:text-xs tracking-wide">Hình dạng của các mặt bên</td>
                  <td className="p-4 bg-sky-50/20 text-indigo-900 font-extrabold">Luôn luôn là Hình chữ nhật</td>
                  <td className="p-4 bg-emerald-50/20 text-emerald-900 font-extrabold">Luôn luôn là Hình chữ nhật</td>
                </tr>
                <tr className="hover:bg-slate-50/50">
                  <td className="p-4 text-slate-400 font-medium font-sans uppercase text-[10px] sm:text-xs tracking-wide">Tổng số mặt</td>
                  <td className="p-4 bg-sky-50/20 text-slate-800">5 mặt (3 mặt bên + 2 đáy)</td>
                  <td className="p-4 bg-emerald-50/20 text-slate-800">6 mặt (4 mặt bên + 2 đáy)</td>
                </tr>
                <tr className="hover:bg-slate-50/50">
                  <td className="p-4 text-slate-400 font-medium font-sans uppercase text-[10px] sm:text-xs tracking-wide">Số đỉnh nhọn</td>
                  <td className="p-4 bg-sky-50/20 text-slate-800">6 đỉnh (3 ở trên, 3 ở dưới)</td>
                  <td className="p-4 bg-emerald-50/20 text-slate-800">8 đỉnh (4 ở trên, 4 ở dưới)</td>
                </tr>
                <tr className="hover:bg-slate-50/50">
                  <td className="p-4 text-slate-400 font-medium font-sans uppercase text-[10px] sm:text-xs tracking-wide">Số cạnh bên dọc</td>
                  <td className="p-4 bg-sky-50/20 text-slate-800">3 cạnh thẳng đứng bằng nhau</td>
                  <td className="p-4 bg-emerald-50/20 text-slate-800">4 cạnh thẳng đứng bằng nhau</td>
                </tr>
                <tr className="hover:bg-slate-50/50">
                  <td className="p-4 text-slate-400 font-medium font-sans uppercase text-[10px] sm:text-xs tracking-wide">Tổng số cạnh</td>
                  <td className="p-4 bg-sky-50/20 text-indigo-950 font-black">9 cạnh (6 cạnh đáy + 3 cạnh bên)</td>
                  <td className="p-4 bg-emerald-50/20 text-emerald-950 font-black font-semibold">12 cạnh (8 cạnh đáy + 4 cạnh bên)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}
