import { useEffect, useRef, useState } from "react";

function App() {
  const canvasRef = useRef(null);

  // 🔹 矩陣參數（滑桿控制）
  const [matrix, setMatrix] = useState({
    a: 1,
    b: 1,
    c: 1,
    d: 1,
  });

  const [point, setPoint] = useState({
    x: 100,
    y: 50,
  });

  // 原始點
  const x = point.x;
  const y = point.y;
  
  const scale = 50;

  // 線性變換
  const transformed = {
    x: matrix.a * point.x + matrix.b * point.y,
    y: matrix.c * point.x + matrix.d * point.y,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = 600;
    canvas.height = 600;

    function drawArrow(fromX, fromY, toX, toY, color) {
      const headLength = 10;

      const dx = toX - fromX;
      const dy = toY - fromY;

      const angle = Math.atan2(dy, dx);

      ctx.strokeStyle = color;
      ctx.fillStyle = color;

      // 畫主線
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();

      // 畫箭頭
      ctx.beginPath();
      ctx.moveTo(toX, toY);
      ctx.lineTo(
        toX - headLength * Math.cos(angle - Math.PI / 6),
        toY - headLength * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        toX - headLength * Math.cos(angle + Math.PI / 6),
        toY - headLength * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();
    }
    function drawGrid(){
      const gridSize = 20;

      for (let i = -300; i <= 300; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(i, -300);
        ctx.lineTo(i, 300);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-300, i);
        ctx.lineTo(300, i);
        ctx.stroke();
      }
    }
    function drawAxis(){
      ctx.strokeStyle = "black";
      ctx.lineWidth = 4;

      ctx.beginPath();
      ctx.moveTo(-300, 0);
      ctx.lineTo(300, 0);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -300);
      ctx.lineTo(0, 300);
      ctx.stroke();
    }
    function startVector(){
      // 原點（藍）
      ctx.fillStyle = "blue";
      ctx.beginPath();
      drawArrow(0, 0, x, -y, "blue");
    }
    function transformedVector(){
      // 變換後（紅）
      ctx.fillStyle = "red";
      ctx.beginPath();
      drawArrow(0, 0, transformed.x, -transformed.y, "red");
    }
    function drawEigenvector(){
      if(v1){
        drawArrow(0,0,v1.x*scale,-v1.y*scale,"purple");
      }
      
      if(v2){
        drawArrow(0,0,v2.x*scale,-v2.y*scale,"orange");
      }
    }
    
    function draw() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.translate(canvas.width / 2, canvas.height / 2);

      drawGrid();
      drawAxis();
      drawArrow();
      drawEigenvector();
      
      // 座標軸
      ctx.strokeStyle = "#ddd";
      ctx.lineWidth = 1;
      
      startVector();
      transformedVector();
      
    }
    draw();
  }, [matrix]); // 🔥 矩陣改變就重畫

  const det = determinant(matrix);
  const tra = trace(matrix)
  const eig = eigenvalues(matrix);
  let v1 = null;
  let v2 = null;
  if(eig){
    v1 = eigenvector(matrix, eig[0]);
    v2 = eigenvector(matrix, eig[1]);
  }


  return (
    <div style={{ textAlign: "center" }}>
      <canvas ref={canvasRef} />
      <div style={{ display: "flex", justifyContent: "center", marginTop: "20px",gap:"60px" }}>

        <div style={{ marginTop: "20px" }}>

          {/*滑桿顯示*/}
          <div style={{ textAlign: "left" }}>
            <SliderDisplay matrix={matrix} setMatrix={setMatrix}/>
          </div>

          {/*矩陣顯示*/}
          <div style={{ marginTop: "20px", fontSize: "20px" }}>
            <MatrixDisplay matrix={matrix} />
          </div>

          {/*determinant顯示*/}
          <div style={{marginTop: "20px"}}>
            det(A) = {det.toFixed(2)} <br/>
            trace(A) = {tra.toFixed(2)}
          </div>

        </div>

          
        <div style={{ textAlign: "left" }}>

          {/*輸入原始點顯示*/}
          <div style={{ marginTop: "10px",fontSize: "20px" }}>
            <PointInput point={point} setPoint={setPoint}/>
          </div>

          {/*座標點顯示*/}
          <div style={{ marginTop: "60px", fontSize: "20px" }}>
            <PointDisplay original={point} transformed={transformed}/>
          </div>

          {/*eigenvalue顯示*/}
          <div style={{marginTop:"10px"}}>
            {eig ? (
              <>
                λ₁ = {eig[0].toFixed(2)} <br/>
                λ₂ = {eig[1].toFixed(2)}
              </>
            ) : (
              <>Complex eigenvalues</>
          )}
          </div>
          <div style={{marginTop:"10px"}}>
            {v1 && (
              <>
                v₁ = ({v1.x.toFixed(2)}, {v1.y.toFixed(2)})
                <br/>
                v₂ = ({v2.x.toFixed(2)}, {v2.y.toFixed(2)})
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
function MatrixDisplay({ matrix }) {
  return (
    <div>
      <div>變換矩陣A：</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        {/* 左大括號 */}
        <div style={{ fontSize: "40px", lineHeight: "1" }}>
          [
        </div>
        {/* 矩陣內容 */}
        <div
          style={{
            margin: "0 10px",
            fontFamily: "monospace",
            textAlign: "center",
          }}
        >
          <div>
            {matrix.a.toFixed(2)} &nbsp; {matrix.b.toFixed(2)}
          </div>
          <div>
            {matrix.c.toFixed(2)} &nbsp; {matrix.d.toFixed(2)}
          </div>
        </div>

        {/* 右大括號 */}
        <div style={{ fontSize: "40px", lineHeight: "1" }}>
          ]
        </div>
      </div>
    </div>
    )
}
function SliderDisplay({ matrix, setMatrix }) {
  return (
    <div>
      
      {/* a */}
      <div>
        a:
        <input
          type="range"
          min="-2"
          max="2"
          step="0.1"
          value={matrix.a}
          onChange={(e) =>
            setMatrix({ ...matrix, a: parseFloat(e.target.value) })
          }
        />
        {matrix.a}
      </div>

      {/* b */}
      <div>
        b:
        <input
          type="range"
          min="-2"
          max="2"
          step="0.1"
          value={matrix.b}
          onChange={(e) =>
            setMatrix({ ...matrix, b: parseFloat(e.target.value) })
          }
        />
        {matrix.b}
      </div>

      {/* c */}
      <div>
        c:
        <input
          type="range"
          min="-2"
          max="2"
          step="0.1"
          value={matrix.c}
          onChange={(e) =>
            setMatrix({ ...matrix, c: parseFloat(e.target.value) })
          }
        />
        {matrix.c}
      </div>

      {/* d */}
      <div>
        d:
        <input
          type="range"
          min="-2"
          max="2"
          step="0.1"
          value={matrix.d}
          onChange={(e) =>
            setMatrix({ ...matrix, d: parseFloat(e.target.value) })
          }
        />
        {matrix.d}
      </div>

    </div>
  );
}
function PointInput({ point, setPoint }) {
  return (
    <div>
      <div>原始點座標：</div>

      <div>
        x : 
        <input
          type="number"
          value={point.x}
          step="0.1"
          onChange={(e) =>
            setPoint({ ...point, x: parseFloat(e.target.value) })
          }
        />
      </div>

      <div>
        y :
        <input
          type="number"
          value={point.y}
          step="0.1"
          onChange={(e) =>
            setPoint({ ...point, y: parseFloat(e.target.value) })
          }
        />
      </div>
    </div>
  );
}
function PointDisplay({ original, transformed }) {
  return (
    <div>
      <div>
        原始點：
        <span style={{ fontFamily: "monospace" }}>
          ({original.x.toFixed(2)}, {original.y.toFixed(2)})
        </span>
      </div>

      <div>
        變換後：
        <span style={{ fontFamily: "monospace" }}>
          ({transformed.x.toFixed(2)}, {transformed.y.toFixed(2)})
        </span>
      </div>
    </div>
  );
}
function determinant({a,b,c,d}) {
  return a*d - b*c;
}
function trace({a,b,c,d}) {
  return a+d;
}
function eigenvalues({a,b,c,d}) {

  const trace = a + d;
  const det = a*d - b*c;

  const discriminant = trace*trace - 4*det;

  if (discriminant < 0) {
    return null; // 複數 eigenvalue
  }

  const lambda1 = (trace + Math.sqrt(discriminant)) / 2;
  const lambda2 = (trace - Math.sqrt(discriminant)) / 2;

  return [lambda1, lambda2];
}
function eigenvector({a,b,c,d}, lambda){

  if (Math.abs(b) > 1e-6) {
    return {x: b, y: lambda - a};
  } 
  else {
    return {x: lambda - d, y: c};
  }

}


export default App;