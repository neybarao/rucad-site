import BrandMark from "./BrandMark";

// Abertura curta, só na primeira página da visita (o script inline em layout.tsx
// marca <html> com "no-loader" nas seguintes). Some sozinha por CSS, sem JavaScript.
export default function LoadingScreen() {
  return (
    <div className="loading" aria-hidden="true">
      <BrandMark className="loading__mark" />
    </div>
  );
}
