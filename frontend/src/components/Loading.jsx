export default function Loading() {
  return (
    <div style={wrap}>
      <div style={spinner}></div>
    </div>
  );
}

const wrap = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: 30
};

const spinner = {
  width: 30,
  height: 30,
  border: "4px solid #334155",
  borderTop: "4px solid #38bdf8",
  borderRadius: "50%",
  animation: "spin 1s linear infinite"
};