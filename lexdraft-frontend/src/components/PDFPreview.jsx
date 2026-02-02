export default function PDFPreview({ html }) {
  return (
    <div className="flex justify-center bg-slate-200 p-6 overflow-y-auto custom-scrollbar">
      <div
        className="bg-white w-[210mm] min-h-[297mm] shadow-2xl p-[20mm] text-slate-900 origin-top transform scale-100"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
