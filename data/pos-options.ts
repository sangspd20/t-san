import type { ToppingOption } from "@/types/pos";

export const sugarOptions = ["0%", "30%", "50%", "70%", "100%"];
export const iceOptions = ["Không đá", "Ít đá", "Bình thường", "Nhiều đá"];
export const toppingOptions: ToppingOption[] = [
  { id: "white", name: "Trân châu trắng", price: 5000 },
  { id: "flan", name: "Bánh flan", price: 5000 },
  { id: "black", name: "Trân châu đen", price: 3000 },
  { id: "grass", name: "Sương sáo", price: 3000 },
];
