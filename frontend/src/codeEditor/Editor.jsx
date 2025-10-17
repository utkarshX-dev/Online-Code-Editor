import React, { useState, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";

const boilerplate = {
  cpp: `#include <iostream>
using namespace std;

int main() {
    // Your code here
    return 0;
}`,
  python: `# Your Python code here
print("Hello World")`,
  javascript: `// Your JavaScript code here
console.log("Hello World");`,
};

const languageIds = { cpp: 54, python: 71, javascript: 63 };

const CodeEditorWithOutput = () => {
  const [language, setLanguage] = useState("cpp");
  const [code, setCode] = useState(boilerplate[language]);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const editorRef = useRef(null);

  useEffect(() => {
    setCode(boilerplate[language]);
    clearMarkers();
  }, [language]);

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  const clearMarkers = () => {
    if (!editorRef.current || !window.monaco) return;
    window.monaco.editor.setModelMarkers(editorRef.current.getModel(), "owner", []);
  };

  const setErrorMarkers = (errorMessage) => {
    if (!editorRef.current || !window.monaco || !errorMessage) return;

    const regex = /:(\d+):\d+: (error|runtime error|exception)/i;
    const lines = errorMessage.split("\n");
    const markers = [];

    lines.forEach((line) => {
      const match = line.match(regex);
      if (match) {
        const lineNumber = parseInt(match[1], 10);
        markers.push({
          startLineNumber: lineNumber,
          startColumn: 1,
          endLineNumber: lineNumber,
          endColumn: 1,
          message: line,
          severity: window.monaco.MarkerSeverity.Error,
        });
      }
    });

    window.monaco.editor.setModelMarkers(editorRef.current.getModel(), "owner", markers);
  };

  // Proper UTF-8 Base64 decode
  const decodeUTF8 = (base64) => {
    if (!base64) return "";
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8").decode(bytes);
  };

  const handleRun = async () => {
    setLoading(true);
    setOutput("Running code...");
    clearMarkers();

    try {
      const res = await fetch(
        "https://ce.judge0.com/submissions/?base64_encoded=true&wait=true",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source_code: btoa(unescape(encodeURIComponent(code))),
            language_id: languageIds[language],
            stdin: btoa(unescape(encodeURIComponent(""))),
          }),
        }
      );

      const result = await res.json();

      let finalOutput = decodeUTF8(result.stdout);
      let errorText = decodeUTF8(result.stderr) + decodeUTF8(result.compile_output);

      if (errorText) {
        finalOutput = errorText;
        setErrorMarkers(errorText);
      }

      setOutput(finalOutput || "No output");
    } catch (err) {
      console.error(err);
      setOutput("Error executing code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: "20px", maxWidth: "1200px", margin: "20px auto" }}>
      <div style={{ flex: 1 }}>
        <div style={{ marginBottom: "10px" }}>
          <label style={{ marginRight: "10px" }}>Language:</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{ padding: "4px 8px" }}
          >
            <option value="cpp">C++</option>
            <option value="python">Python</option>
            <option value="javascript">JavaScript</option>
          </select>
        </div>

        <Editor
          height="400px"
          language={language}
          value={code}
          onChange={setCode}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            suggestOnTriggerCharacters: true,
            tabCompletion: "on",
            wordBasedSuggestions: true,
            quickSuggestions: true,
            minimap: { enabled: false },
            automaticLayout: true,
          }}
        />

        <button
          onClick={handleRun}
          disabled={loading}
          style={{
            marginTop: "10px",
            padding: "8px 16px",
            backgroundColor: "#1e40af",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          {loading ? "Running..." : "Run Code"}
        </button>
      </div>

      <div
        style={{
          flex: 1,
          height: "400px",
          backgroundColor: "#1e1e1e",
          color: "#d4d4d4",
          padding: "10px",
          borderRadius: "4px",
          whiteSpace: "pre-wrap",
          overflowY: "auto",
          fontFamily: "monospace",
        }}
      >
        {output || "Output will appear here"}
      </div>
    </div>
  );
};

export default CodeEditorWithOutput;
