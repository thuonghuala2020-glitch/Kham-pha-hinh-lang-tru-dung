import React, { useState } from 'react';
import { ToggleLeft, ToggleRight, HelpCircle, GraduationCap, ChevronDown, ChevronUp, Sparkles, Eye, RotateCw } from 'lucide-react';

interface TeacherGuideProps {
  isVisible: boolean;
  onToggleVisible: () => void;
  onTriggerAction: (actionType: 'highlight' | 'highlight_clear' | 'unfold' | 'fold' | 'auto_rotate' | 'reset', value?: any) => void;
}

export default function TeacherGuide({
  isVisible,
  onToggleVisible,
  onTriggerAction,
}: TeacherGuideProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const guideQuestions = [
    {
      title: '1. Quan sát tổng quát',
      question: 'Các em hãy quan sát tổng thể hình khối đang hiển thị trên màn hình.',
      tip: 'Mẹo cho giáo viên: Hãy quay mô hình hoặc bấm tự động xoay để học sinh làm quen với góc nhìn 3D trước.',
      actions: [
        { label: '🔄 Bật/Tắt xoay mô hình', action: 'auto_rotate', param: null },
        { label: '📐 Đặt lại góc nhìn chuẩn', action: 'reset', param: null },
      ],
    },
    {
      title: '2. Xác định các Đỉnh',
      question: 'Có bao nhiêu đỉnh trên khối hình? Hãy đọc tên các đỉnh mà em nhìn thấy.',
      tip: 'Mẹo cho giáo viên: Giúp học sinh nhận biết đỉnh ở đáy dưới (A, B, C...) và các đỉnh tương ứng ở mặt đáy trên (A\', B\', C\'...).',
      actions: [
        { label: '🔴 Làm nổi bật tất cả Đỉnh', action: 'highlight', param: { type: 'vertex', id: 'all_vertices' } },
        { label: '✨ Tắt nổi bật', action: 'highlight_clear', param: null },
      ],
    },
    {
      title: '3. Khám phá các Mặt đáy',
      question: 'Mặt nào là mặt đáy? Hai mặt đáy này nằm ở vị trí nào và có quan hệ như thế nào với nhau?',
      tip: 'Mẹo học tập: Hai mặt đáy song song và luôn có hình dạng tam giác hoặc tứ giác giống hệt nhau (bằng nhau).',
      actions: [
        { label: '🔵 Tô màu 2 Mặt Đáy', action: 'highlight', param: { type: 'face', id: 'base' } },
        { label: '🔷 Làm nổi bật các Cạnh Đáy', action: 'highlight', param: { type: 'edge', id: 'base_edges' } },
        { label: '✨ Tắt nổi bật', action: 'highlight_clear', param: null },
      ],
    },
    {
      title: '4. Đặc điểm các Cạnh bên',
      question: 'Các cạnh bên nối các đỉnh tương ứng có đặc điểm gì đặc biệt? (Độ dài, hướng)',
      tip: 'Kiến thức cốt lõi: Các cạnh bên là các đoạn thẳng song song và bằng nhau, đồng thời vuông góc với hai mặt đáy.',
      actions: [
        { label: '🟢 Làm nổi bật các Cạnh Bên', action: 'highlight', param: { type: 'edge', id: 'lateral_edges' } },
        { label: '✨ Tắt nổi bật', action: 'highlight_clear', param: null },
      ],
    },
    {
      title: '5. Đặc điểm các Mặt bên',
      question: 'Hình lăng trụ đứng có bao nhiêu mặt bên? Các mặt bên có dạng hình phẳng gì?',
      tip: 'Nhận xét trực quan: Các mặt bên của hình lăng trụ đứng luôn là các hình chữ nhật.',
      actions: [
        { label: '🟡 Tô màu các Mặt Bên', action: 'highlight', param: { type: 'face', id: 'lateral' } },
        { label: '✨ Tắt nổi bật', action: 'highlight_clear', param: null },
      ],
    },
    {
      title: '6. Khai triển & Lắp ráp (Tập trung)',
      question: 'Khi "mở" hình phẳng hay khai triển hình lăng trụ ra, các mặt đáy và mặt bên sắp xếp như thế nào?',
      tip: 'Kết luận: Hình khai triển gồm các hình chữ nhật mặt bên xếp liền kề nhau và hai mặt đáy bằng nhau úp ghép liên tiếp ở viền.',
      actions: [
        { label: '📖 Khai triển phẳng (Mở)', action: 'unfold', param: null },
        { label: '📦 Ghép lại khối lăng trụ', action: 'fold', param: null },
      ],
    },
  ];

  return (
    <div id="teacher-guide" className="w-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300">
      {/* Drawer Header */}
      <div
        id="guide-drawer-header"
        onClick={onToggleVisible}
        className="bg-slate-900 hover:bg-slate-950 text-white p-5 cursor-pointer flex justify-between items-center transition-all"
      >
        <div className="flex items-center gap-3">
          <GraduationCap className="h-6 w-6 text-indigo-400" />
          <div>
            <h2 className="text-lg font-bold tracking-wide">Lời thoại gợi mở dành cho Giáo viên</h2>
            <p className="text-xs text-slate-450 font-normal">Sắp xếp theo tiến trình bài học chuẩn Sách giáo khoa</p>
          </div>
        </div>
        <button
          id="toggle-guide-panel-btn"
          aria-label={isVisible ? "Ẩn gợi ý" : "Hiện gợi ý"}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg transition-all"
        >
          {isVisible ? (
            <>
              <span>Ẩn gợi ý</span>
              <ToggleRight className="h-5 w-5 text-indigo-400" />
            </>
          ) : (
            <>
              <span>Hiện gợi ý</span>
              <ToggleLeft className="h-5 w-5 text-slate-400" />
            </>
          )}
        </button>
      </div>

      {/* Accordion Questions */}
      {isVisible && (
        <div id="guide-questions-container" className="p-4 sm:p-6 space-y-4 max-h-[460px] overflow-y-auto bg-slate-50/30">
          {guideQuestions.map((item, index) => {
            const isExpanded = expandedIndex === index;
            // Map step color themes from the design HTML
            const bgClass = index === 0 || index === 2 
              ? 'bg-indigo-50 border-l-4 border-indigo-400' 
              : index === 1 || index === 3 
              ? 'bg-emerald-50 border-l-4 border-emerald-400' 
              : 'bg-amber-50 border-l-4 border-amber-400';

            const borderTheme = isExpanded
              ? 'border-slate-350 bg-white shadow-xs'
              : 'border-slate-200 bg-white hover:border-slate-300';

            return (
              <div
                key={index}
                id={`guide-item-${index}`}
                className={`border rounded-xl overflow-hidden transition-all duration-200 ${borderTheme}`}
              >
                {/* Question Row Header */}
                <button
                  id={`guide-step-btn-${index}`}
                  onClick={() => setExpandedIndex(isExpanded ? null : index)}
                  className="w-full flex justify-between items-center p-4 text-left font-sans transition-all cursor-pointer"
                >
                  <span className="font-bold text-slate-800 text-sm sm:text-base flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-500 shrink-0" />
                    {item.title}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-5 w-5 text-indigo-500" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-400" />
                  )}
                </button>

                {/* Question Body */}
                {isExpanded && (
                  <div id={`guide-step-content-${index}`} className="px-4 pb-5 pt-1 border-t border-slate-100 space-y-4 animate-fadeIn">
                    <div className={`${bgClass} p-4 rounded-r-xl rounded-l-xs mt-3`}>
                      <p className="text-slate-700 font-bold leading-relaxed italic text-base sm:text-lg">
                        &ldquo; {item.question} &rdquo;
                      </p>
                    </div>
                    
                    {/* Pedagogy Hint block */}
                    <div className="bg-slate-100 p-3.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-600 block leading-relaxed font-sans">
                      <HelpCircle className="h-4.5 w-4.5 text-amber-600 inline mr-1.5 shrink-0 align-sub" />
                      <strong>Ghi chú sư phạm:</strong> {item.tip}
                    </div>

                    {/* Quick Trigger Buttons mapping */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {item.actions.map((act, aIdx) => (
                        <button
                          key={aIdx}
                          id={`quick-action-${index}-${aIdx}`}
                          onClick={() => onTriggerAction(act.action as any, act.param)}
                          className={`text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl border transition-all duration-150 active:scale-95 flex items-center gap-1.5 cursor-pointer ${
                            act.action === 'highlight_clear'
                              ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 shadow-xs'
                              : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-100 font-semibold shadow-xs'
                          }`}
                        >
                          <Eye className="h-4 w-4 text-indigo-500 shrink-0" />
                          {act.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
