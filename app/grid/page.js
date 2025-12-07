// app/grid/page.jsx
'use client'
import { useEffect, useState } from "react";
import PixelDeliveryVisualize from "./GridNew";
import { generateGrid, getTraffic } from "./Grid.service";
import { createGridData } from "./utils/gridParser";

export default function Page() {
  const [gridData, setGridData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchGridData = async (isNewGrid = false) => {
    try {
      if (isNewGrid) {
        setIsGenerating(true);
      } else {
        setLoading(true);
      }
      setError(null);
      
      // Fetch grid generation first
      const gridResponse = await generateGrid();
      
      // Then fetch traffic data
      const trafficResponse = await getTraffic();
      
      // Parse and combine the data
      const parsedData = createGridData(gridResponse, trafficResponse);
      setGridData(parsedData);
    } catch (err) {
      console.error("Error fetching grid data:", err);
      setError(err.message || "Failed to load grid data");
    } finally {
      setLoading(false);
      setIsGenerating(false);
    }
  };

  const handleGenerateNewGrid = () => {
    fetchGridData(true);
  };

  useEffect(() => {
    fetchGridData();
  }, []);

  if (loading) {
    return (
      <div style={{ 
        padding: 20, 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        background: '#0a0a0a',
        color: '#fff'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            fontSize: '24px', 
            marginBottom: '10px',
            animation: 'pulse 1.5s ease-in-out infinite'
          }}>
            Loading Grid...
          </div>
          <div>Fetching data from API...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        padding: 20, 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        background: '#0a0a0a',
        color: '#ff6b6b'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', marginBottom: '10px' }}>
            Error Loading Grid
          </div>
          <div>{error}</div>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              background: '#4c6ef5',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      {/* Generate New Grid Button */}
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
       
      }}>
        <button
          onClick={handleGenerateNewGrid}
          disabled={isGenerating}
          style={{
            background: isGenerating ? "#666" : "#059669",
            color: "#FFF",
            padding: "12px 20px",
            borderRadius: "2px",
            border: "2px solid #0F172A",
            boxShadow: "2px 2px 0px rgba(0,0,0,0.4), inset -1px -1px 0px rgba(0,0,0,0.2)",
            cursor: isGenerating ? "not-allowed" : "pointer",
            fontWeight: "bolder",
            fontSize: "12px",
            minWidth: "200px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            transition: "all 0.2s ease"
          }}
          onMouseOver={(e) => {
            if (!isGenerating) {
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "3px 3px 0px rgba(0,0,0,0.4), inset -1px -1px 0px rgba(0,0,0,0.2)";
              e.target.style.background = "#047857";
            }
          }}
          onMouseOut={(e) => {
            if (!isGenerating) {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "2px 2px 0px rgba(0,0,0,0.4), inset -1px -1px 0px rgba(0,0,0,0.2)";
              e.target.style.background = "#059669";
            }
          }}
        >
          {isGenerating ? (
            <>
              <div style={{
                width: "16px",
                height: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                borderTopColor: "white",
                borderRadius: "50%",
                animation: "spin 1s linear infinite"
              }} />
              Generating New Grid...
            </>
          ) : (
            <>
              <svg 
                width="20" 
                height="20" 
                fill="currentColor" 
                viewBox="0 0 16 16"
                style={{ marginRight: "4px" }}
              >
                <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z"/>
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z"/>
              </svg>
              Generate New Grid
            </>
          )}
        </button>
      </div>

      {/* Grid Visualization */}
      {gridData && <PixelDeliveryVisualize data={gridData} />}
      
      {/* Styles */}
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}