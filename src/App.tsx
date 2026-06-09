import { useEffect, useState } from "react";
import "./App.css";

const sites = [
  "T-타워", "장안", "용인", "인재개발원", "보라매", "분당", "성수", "수유", "인천",
  "둔산", "부사", "청주", "원주", "명륜", "부암", "데이터", "안락", "태평", "본리",
  "신천", "중동", "우산", "전주", "송정", "제주", "오리온", "판교", "서린",
  "디지털리얼티", "행복나눔재단", "삼화타워", "센트로시티", "종로/관훈", "서산공장",
  "워커힐 거점오피스", "센터원 서울사무소", "서강대", "인천석유화학", "넥실리스",
  "영시티", "스타크빌딩", "11번가", "테크원", "모비언트 안산", "모비언트 광주",
  "오토에버 광주", "위아 마그넷 아산", "현대위아 평택", "유타워", "테이크호텔",
  "종로타워", "무의연수원"
];

const documents = [
  { key: "daily", name: "관리감독자 업무일지", type: "PDF" },
  { key: "health", name: "건강검진관리현황", type: "Excel" },
  { key: "education", name: "산업안전보건교육 현황", type: "Excel" },
  { key: "contractor", name: "위탁업체 보고서", type: "PDF" },
];

function App() {
  const [records, setRecords] = useState<any>({});
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [selectedSite, setSelectedSite] = useState(sites[0]);
  const [fileName, setFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [searchText, setSearchText] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("2026-06");
  const [isAdmin, setIsAdmin] = useState(false);
useEffect(() => {
  const monthKey = `chm-records-${selectedMonth}`;
  const saved = localStorage.getItem(monthKey);

  if (saved) {
    setRecords(JSON.parse(saved));
    return;
  }

  if (selectedMonth === "2026-06") {
    const oldSaved = localStorage.getItem("chm-records");

    if (oldSaved) {
      localStorage.setItem(monthKey, oldSaved);
      setRecords(JSON.parse(oldSaved));
      return;
    }
  }

  setRecords({});
}, [selectedMonth]);

const saveRecords = (nextRecords: any) => {
  setRecords(nextRecords);
  localStorage.setItem(`chm-records-${selectedMonth}`, JSON.stringify(nextRecords));
};
const downloadAllFiles = async (doc: any) => {
  const files = sites
    .filter((site) => {
      const file = records[site]?.[doc.key];
      return file && file.savedName && file.originalName;
    })
    .map((site) => {
      const file = records[site][doc.key];
      const ext = file.originalName.slice(file.originalName.lastIndexOf("."));

      return {
        savedName: file.savedName,
        downloadName: `${selectedMonth}_${site}_${doc.name}${ext}`,
      };
    });

  if (files.length === 0) {
    alert("다운로드할 파일이 없습니다.");
    return;
  }

  files.forEach((file, index) => {
    setTimeout(() => {
      const a = document.createElement("a");
      a.href = `http://localhost:5000/download/${encodeURIComponent(file.savedName)}?name=${encodeURIComponent(file.downloadName)}`;
      a.download = file.downloadName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }, index * 500);
  });
};
  const openUpload = (doc: any) => {
    setSelectedDoc(doc);
    setSelectedSite(sites[0]);
    setFileName("");
  };

  const submitFile = async () => {
  if (!selectedDoc) return;

  if (!selectedFile) {
    alert("파일을 선택해주세요.");
    return;
  }

  const formData = new FormData();
  formData.append("file", selectedFile);

  try {
    const response = await fetch("http://localhost:5000/upload", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

const nextRecords = {
  ...records,
  [selectedSite]: {
    ...records[selectedSite],
    [selectedDoc.key]: {
savedName: result.filename,
originalName: result.originalName,
submittedAt: new Date().toLocaleString("ko-KR"),
    },
  },
};

    saveRecords(nextRecords);

    alert(`${selectedSite} / ${selectedDoc.name} 제출 완료`);

    setSelectedDoc(null);
    setSelectedFile(null);
    setFileName("");
  } catch (err) {
    console.error(err);
    alert("업로드 실패");
  }
};

  const getSubmittedCount = (docKey: string) => {
    return sites.filter((site) => records[site]?.[docKey]).length;
  };

  const getStatus = (site: string, docKey: string) => {
    return records[site]?.[docKey] ? "제출완료" : "미제출";
  };

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>안전보건 자료관리 시스템</h1>
          <p>CHM 사업장 월별 제출자료 통합관리</p>
        </div>
        <div className="date">
  {isAdmin ? "관리자 모드" : "사업장 모드"} | {selectedMonth} 자료

  <button
    style={{
      marginLeft: "12px",
      padding: "6px 10px",
      borderRadius: "6px",
      border: "none",
      cursor: "pointer",
    }}
    onClick={() => {
      if (isAdmin) {
        setIsAdmin(false);
        return;
      }

      const password = window.prompt("관리자 비밀번호를 입력하세요.");

      if (password === "1234") {
        setIsAdmin(true);
      } else {
        alert("비밀번호가 틀렸습니다.");
      }
    }}
  >
    {isAdmin ? "사업장 모드로 전환" : "관리자 모드"}
  </button>
</div>
      </header>

      <main className="container">
        <section className="summary">
          <div className="summary-card blue">
            <p>전체 사업장</p>
            <h2>{sites.length}개소</h2>
          </div>

          {documents.map((doc) => {
            const count = getSubmittedCount(doc.key);
            return (
              <div className="summary-card" key={doc.key}>
                <p>{doc.name}</p>
                <h2>{count} / {sites.length}</h2>
                <span>{Math.round((count / sites.length) * 100)}% 제출</span>
              </div>
            );
          })}
        </section>

        <section className="upload-panel">
          <h2>자료 업로드</h2>
          <div className="upload-grid">
            {documents.map((doc) => (
              <div className="upload-card" key={doc.key}>
                <div>
                  <h3>{doc.name}</h3>
                  <p>{doc.type} 양식 통일</p>
                </div>
                <button onClick={() => openUpload(doc)}>업로드</button>
 {isAdmin && (
  <button
    className="download-all-btn"
    onClick={() => downloadAllFiles(doc)}
  >
    일괄 다운로드
  </button>
)}
              </div>
            ))}
          </div>
        </section>

        <section className="status-panel">
          <div style={{ marginBottom: "15px" }}>
  <input
    type="text"
    placeholder="사업장 검색"
    value={searchText}
    onChange={(e) => setSearchText(e.target.value)}
    style={{
      width: "250px",
      padding: "8px",
      border: "1px solid #ccc",
      borderRadius: "6px",
    }}
  />
</div>
<div style={{ marginBottom: "15px" }}>
  <select
    value={selectedMonth}
    onChange={(e) => setSelectedMonth(e.target.value)}
    style={{
      padding: "8px",
      borderRadius: "6px",
      border: "1px solid #ccc",
    }}
  >
    <option value="2026-06">2026-06</option>
    <option value="2026-07">2026-07</option>
    <option value="2026-08">2026-08</option>
  </select>
</div>
          <div className="section-title">
            <h2>사업장별 제출현황</h2>
            <button className="download-btn">전체 일괄 다운로드</button>
          </div>

          <table>
            <thead>
              <tr>
                <th>사업장</th>
                {documents.map((doc) => (
                  <th key={doc.key}>{doc.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sites
  .filter((site) =>
    site.toLowerCase().includes(searchText.toLowerCase())
  )
  .map((site) => (
                <tr key={site}>
                  <td>{site}</td>
                  {documents.map((doc) => (
                    <td
                      key={doc.key}
                      className={getStatus(site, doc.key) === "제출완료" ? "done" : "not-done"}
                    >
                    {records[site]?.[doc.key] ? (
  <div>
    <strong>제출완료</strong>
    {isAdmin && (
    <button
  style={{
    marginLeft: "8px",
    fontSize: "11px",
    padding: "2px 6px",
    cursor: "pointer",
  }}
onClick={() => {
  const confirmed = window.confirm(
    "정말 삭제하시겠습니까?"
  );

  if (!confirmed) return;

  const nextRecords = { ...records };

  delete nextRecords[site][doc.key];

  saveRecords(nextRecords);
}}
>
  삭제
</button>
)}
<p
  style={{
    margin: "4px 0",
    fontSize: "11px",
    color: "#666",
  }}
>
  {records[site][doc.key].submittedAt}
</p>
   <a
 href={`http://localhost:5000/uploads/${encodeURIComponent(records[site][doc.key].savedName)}`}
  target="_blank"
  rel="noreferrer"
  className="uploaded-file-name"
>
{records[site][doc.key].originalName}
</a>
      
    
  </div>
) : (
  "미제출"
)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>

      {selectedDoc && (
        <div className="modal-bg">
          <div className="modal">
            <h2>{selectedDoc.name} 업로드</h2>

            <label>사업장 선택</label>
            <select value={selectedSite} onChange={(e) => setSelectedSite(e.target.value)}>
              {sites.map((site) => (
                <option key={site} value={site}>{site}</option>
              ))}
            </select>

            <label>파일 선택</label>
            <input
              type="file"
             onChange={(e) => {
  setFileName(e.target.files?.[0]?.name || "");
  setSelectedFile(e.target.files?.[0] || null);
}}
            />

            {fileName && <p className="file-name">선택 파일: {fileName}</p>}

            <div className="modal-buttons">
              <button onClick={submitFile}>제출</button>
              <button className="cancel-btn" onClick={() => setSelectedDoc(null)}>취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;