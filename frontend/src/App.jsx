import CodeEditorWithOutput from "./codeEditor/Editor.jsx";

function App() {
  const handleRun = (userCode) => {
    console.log("User code:", userCode);
    alert(userCode);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <div style={{ flex: 1 }}>
        <h1 style={{ textAlign: "center" }}>Code Editor</h1>
        <CodeEditorWithOutput onSubmit={handleRun} />
      </div>

      <footer
        style={{
          textAlign: "center",
          padding: "10px 0",
          backgroundColor: "#1e40af",
          color: "white",
          fontWeight: "bold",
        }}
      >
        Made by Utkarsh
      </footer>
    </div>
  );
}

export default App;
