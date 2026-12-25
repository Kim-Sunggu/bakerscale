// 재료 밀도 45종. 1컵 = 240ml 기준이며 gPerMl = gPerCup / 240 (소수점 3자리 반올림).
// 가루류는 체 치지 않고 스푼으로 담아 윗면을 깎은 상태의 통상값이다.
export const INGREDIENTS = [
  // 가루류 12
  { id: 'ING-01', name: '강력분', nameEn: 'Bread Flour', category: 'flour', gPerCup: 120, gPerMl: 0.5 },
  { id: 'ING-02', name: '중력분', nameEn: 'All-Purpose Flour', category: 'flour', gPerCup: 120, gPerMl: 0.5 },
  { id: 'ING-03', name: '박력분', nameEn: 'Cake Flour', category: 'flour', gPerCup: 114, gPerMl: 0.475 },
  { id: 'ING-04', name: '통밀가루', nameEn: 'Whole Wheat Flour', category: 'flour', gPerCup: 113, gPerMl: 0.471 },
  { id: 'ING-05', name: '아몬드가루', nameEn: 'Almond Flour', category: 'flour', gPerCup: 96, gPerMl: 0.4 },
  { id: 'ING-06', name: '코코아가루(천연)', nameEn: 'Natural Cocoa Powder', category: 'flour', gPerCup: 85, gPerMl: 0.354 },
  { id: 'ING-07', name: '옥수수전분', nameEn: 'Cornstarch', category: 'flour', gPerCup: 112, gPerMl: 0.467 },
  { id: 'ING-08', name: '호밀가루', nameEn: 'Rye Flour', category: 'flour', gPerCup: 106, gPerMl: 0.442 },
  { id: 'ING-09', name: '쌀가루(건식)', nameEn: 'Rice Flour', category: 'flour', gPerCup: 142, gPerMl: 0.592 },
  { id: 'ING-10', name: '타피오카전분', nameEn: 'Tapioca Starch', category: 'flour', gPerCup: 113, gPerMl: 0.471 },
  { id: 'ING-11', name: '베이킹파우더', nameEn: 'Baking Powder', category: 'flour', gPerCup: 192, gPerMl: 0.8 },
  { id: 'ING-12', name: '소금(고운 소금)', nameEn: 'Table Salt', category: 'flour', gPerCup: 288, gPerMl: 1.2 },

  // 당류 8
  { id: 'ING-13', name: '백설탕', nameEn: 'White Sugar', category: 'sugar', gPerCup: 200, gPerMl: 0.833 },
  { id: 'ING-14', name: '황설탕', nameEn: 'Golden Sugar', category: 'sugar', gPerCup: 200, gPerMl: 0.833 },
  { id: 'ING-15', name: '슈거파우더', nameEn: 'Powdered Sugar', category: 'sugar', gPerCup: 113, gPerMl: 0.471 },
  { id: 'ING-16', name: '브라운슈가(눌러 담기)', nameEn: 'Brown Sugar, Packed', category: 'sugar', gPerCup: 213, gPerMl: 0.888 },
  { id: 'ING-17', name: '꿀', nameEn: 'Honey', category: 'sugar', gPerCup: 336, gPerMl: 1.4 },
  { id: 'ING-18', name: '물엿', nameEn: 'Corn Syrup', category: 'sugar', gPerCup: 328, gPerMl: 1.367 },
  { id: 'ING-19', name: '메이플시럽', nameEn: 'Maple Syrup', category: 'sugar', gPerCup: 312, gPerMl: 1.3 },
  { id: 'ING-20', name: '초콜릿칩', nameEn: 'Chocolate Chips', category: 'sugar', gPerCup: 170, gPerMl: 0.708 },

  // 유지·유제품 10
  { id: 'ING-21', name: '버터(가염)', nameEn: 'Salted Butter', category: 'fat_dairy', gPerCup: 227, gPerMl: 0.946 },
  { id: 'ING-22', name: '무염버터', nameEn: 'Unsalted Butter', category: 'fat_dairy', gPerCup: 227, gPerMl: 0.946 },
  { id: 'ING-23', name: '마가린', nameEn: 'Margarine', category: 'fat_dairy', gPerCup: 227, gPerMl: 0.946 },
  { id: 'ING-24', name: '생크림', nameEn: 'Heavy Cream', category: 'fat_dairy', gPerCup: 238, gPerMl: 0.992 },
  { id: 'ING-25', name: '우유', nameEn: 'Milk', category: 'fat_dairy', gPerCup: 247, gPerMl: 1.029 },
  { id: 'ING-26', name: '요구르트(플레인)', nameEn: 'Plain Yogurt', category: 'fat_dairy', gPerCup: 245, gPerMl: 1.021 },
  { id: 'ING-27', name: '크림치즈', nameEn: 'Cream Cheese', category: 'fat_dairy', gPerCup: 227, gPerMl: 0.946 },
  { id: 'ING-28', name: '마스카포네', nameEn: 'Mascarpone', category: 'fat_dairy', gPerCup: 227, gPerMl: 0.946 },
  { id: 'ING-29', name: '식용유', nameEn: 'Vegetable Oil', category: 'fat_dairy', gPerCup: 220, gPerMl: 0.917 },
  { id: 'ING-30', name: '코코넛오일', nameEn: 'Coconut Oil', category: 'fat_dairy', gPerCup: 218, gPerMl: 0.908 },

  // 액체·달걀 7
  { id: 'ING-31', name: '물', nameEn: 'Water', category: 'liquid_egg', gPerCup: 240, gPerMl: 1 },
  { id: 'ING-32', name: '달걀(전란)', nameEn: 'Whole Egg', category: 'liquid_egg', gPerCup: 240, gPerMl: 1 },
  { id: 'ING-33', name: '달걀흰자', nameEn: 'Egg White', category: 'liquid_egg', gPerCup: 243, gPerMl: 1.013 },
  { id: 'ING-34', name: '달걀노른자', nameEn: 'Egg Yolk', category: 'liquid_egg', gPerCup: 243, gPerMl: 1.013 },
  { id: 'ING-35', name: '레몬즙', nameEn: 'Lemon Juice', category: 'liquid_egg', gPerCup: 244, gPerMl: 1.017 },
  { id: 'ING-36', name: '바닐라익스트랙', nameEn: 'Vanilla Extract', category: 'liquid_egg', gPerCup: 208, gPerMl: 0.867 },
  { id: 'ING-37', name: '럼주', nameEn: 'Rum', category: 'liquid_egg', gPerCup: 222, gPerMl: 0.925 },

  // 기타·첨가물 8
  { id: 'ING-38', name: '인스턴트 드라이이스트', nameEn: 'Instant Dry Yeast', category: 'other', gPerCup: 149, gPerMl: 0.621 },
  { id: 'ING-39', name: '베이킹소다', nameEn: 'Baking Soda', category: 'other', gPerCup: 221, gPerMl: 0.921 },
  { id: 'ING-40', name: '젤라틴(가루)', nameEn: 'Gelatin Powder', category: 'other', gPerCup: 150, gPerMl: 0.625 },
  { id: 'ING-41', name: '견과류(다진 호두)', nameEn: 'Chopped Walnuts', category: 'other', gPerCup: 113, gPerMl: 0.471 },
  { id: 'ING-42', name: '건포도', nameEn: 'Raisins', category: 'other', gPerCup: 149, gPerMl: 0.621 },
  { id: 'ING-43', name: '오트밀(압착 귀리)', nameEn: 'Rolled Oats', category: 'other', gPerCup: 89, gPerMl: 0.371 },
  { id: 'ING-44', name: '코코아파우더(더치)', nameEn: 'Dutch-Process Cocoa Powder', category: 'other', gPerCup: 84, gPerMl: 0.35 },
  { id: 'ING-45', name: '시나몬가루', nameEn: 'Ground Cinnamon', category: 'other', gPerCup: 125, gPerMl: 0.521 },
];
