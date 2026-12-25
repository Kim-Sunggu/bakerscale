// 기본 레시피 60종 (제빵퍼센트: 가루 합계 = 100%)
// - 반죽 수분으로 쓰는 우유는 liquid로 분류해 수화율에 포함한다.
// - 이름에 (필링)이 붙은 재료는 반죽이 아니라 속을 채우는 재료이며 수화율에 넣지 않는다.
// - 이스트는 인스턴트 드라이이스트 기준이다.

const flour = (name, pct) => ({ name, pct, category: 'flour' });
const liquid = (name, pct) => ({ name, pct, category: 'liquid' });
const sugar = (name, pct) => ({ name, pct, category: 'sugar' });
const fat = (name, pct) => ({ name, pct, category: 'fat' });
const egg = (name, pct) => ({ name, pct, category: 'egg' });
const dairy = (name, pct) => ({ name, pct, category: 'dairy' });
const yeast = (name, pct) => ({ name, pct, category: 'yeast' });
const salt = (pct) => ({ name: '소금', pct, category: 'salt' });
const other = (name, pct) => ({ name, pct, category: 'other' });

export const RECIPES = [
  // ───── 식빵·하드계열 12 ─────
  {
    id: 'R-01', name: '식빵', nameEn: 'White Pan Bread', category: 'bread',
    tags: ['식빵', '기본빵', '토스트', '샌드위치'],
    items: [flour('강력분', 100), liquid('물', 68), sugar('설탕', 5), fat('버터', 5), dairy('탈지분유', 3), salt(2), yeast('이스트', 1.2)],
  },
  {
    id: 'R-02', name: '통밀식빵', nameEn: 'Whole Wheat Pan Bread', category: 'bread',
    tags: ['식빵', '통밀', '건강빵', '샌드위치'],
    items: [flour('강력분', 60), flour('통밀가루', 40), liquid('물', 70), sugar('꿀', 6), fat('버터', 5), salt(2), yeast('이스트', 1.2)],
  },
  {
    id: 'R-03', name: '우유식빵', nameEn: 'Milk Pan Bread', category: 'bread',
    tags: ['식빵', '우유', '부드러운빵', '토스트'],
    items: [flour('강력분', 100), liquid('우유', 75), sugar('설탕', 8), fat('버터', 8), salt(1.8), yeast('이스트', 1.3)],
  },
  {
    id: 'R-04', name: '탕종식빵', nameEn: 'Tangzhong Milk Bread', category: 'bread',
    tags: ['식빵', '탕종', '쫄깃한빵', '우유'],
    items: [flour('강력분', 100), liquid('물', 45), liquid('우유', 27), sugar('설탕', 10), fat('버터', 8), salt(1.8), yeast('이스트', 1.2)],
  },
  {
    id: 'R-05', name: '깜빠뉴', nameEn: 'Pain de Campagne', category: 'bread',
    tags: ['캉파뉴', '시골빵', '하드계열', '르방', '호밀'],
    items: [flour('강력분', 85), flour('호밀가루', 15), liquid('물', 72), yeast('르방(천연발효종)', 20), salt(2), yeast('이스트', 0.2)],
  },
  {
    id: 'R-06', name: '바게트', nameEn: 'Baguette', category: 'bread',
    tags: ['프랑스빵', '하드계열', '무설탕', '바삭한빵'],
    items: [flour('프랑스밀가루(T55)', 100), liquid('물', 68), salt(2), yeast('이스트', 0.6), other('몰트 엑기스', 0.3)],
  },
  {
    id: 'R-07', name: '치아바타', nameEn: 'Ciabatta', category: 'bread',
    tags: ['이탈리아빵', '하드계열', '고수분', '샌드위치'],
    items: [flour('강력분', 100), liquid('물', 80), fat('올리브오일', 5), salt(2), yeast('이스트', 0.8)],
  },
  {
    id: 'R-08', name: '포카치아', nameEn: 'Focaccia', category: 'bread',
    tags: ['이탈리아빵', '올리브오일', '허브', '고수분'],
    items: [flour('강력분', 100), liquid('물', 78), fat('올리브오일', 8), salt(2.2), yeast('이스트', 1), other('로즈마리', 0.5)],
  },
  {
    id: 'R-09', name: '베이글', nameEn: 'Bagel', category: 'bread',
    tags: ['뉴욕베이글', '쫄깃한빵', '데치는빵', '샌드위치'],
    items: [flour('강력분', 100), liquid('물', 57), sugar('설탕', 4), fat('식용유', 2), salt(2), yeast('이스트', 1)],
  },
  {
    id: 'R-10', name: '사워도우', nameEn: 'Sourdough Bread', category: 'bread',
    tags: ['천연발효', '르방', '하드계열', '저온숙성'],
    items: [flour('강력분', 90), flour('통밀가루', 10), liquid('물', 75), yeast('르방(천연발효종)', 20), salt(2)],
  },
  {
    id: 'R-11', name: '호밀빵', nameEn: 'Rye Bread', category: 'bread',
    tags: ['호밀', '독일빵', '건강빵', '하드계열'],
    items: [flour('강력분', 70), flour('호밀가루', 30), liquid('물', 68), sugar('꿀', 3), salt(2), yeast('이스트', 1), other('캐러웨이씨', 1)],
  },
  {
    id: 'R-12', name: '호두건포도빵', nameEn: 'Walnut Raisin Bread', category: 'bread',
    tags: ['호두', '건포도', '견과류', '하드계열', '통밀'],
    items: [flour('강력분', 80), flour('통밀가루', 20), liquid('물', 70), sugar('꿀', 4), salt(2), yeast('이스트', 1), other('호두', 20), other('건포도', 20)],
  },

  // ───── 단과자·조리빵 12 ─────
  {
    id: 'R-13', name: '브리오슈', nameEn: 'Brioche', category: 'sweetbread',
    tags: ['버터빵', '프랑스빵', '달걀빵', '고배합'],
    items: [flour('강력분', 100), egg('달걀', 50), liquid('우유', 15), fat('버터', 50), sugar('설탕', 12), salt(2), yeast('이스트', 1.5)],
  },
  {
    id: 'R-14', name: '소보로빵', nameEn: 'Soboro Streusel Bun', category: 'sweetbread',
    tags: ['곰보빵', '단과자', '땅콩버터', '간식빵'],
    items: [flour('강력분', 100), liquid('물', 47), egg('달걀', 12), sugar('설탕', 18), fat('버터', 12), dairy('탈지분유', 3), salt(1.5), yeast('이스트', 1.8), other('소보로 토핑', 100)],
  },
  {
    id: 'R-15', name: '단팥빵', nameEn: 'Sweet Red Bean Bun', category: 'sweetbread',
    tags: ['팥빵', '앙금빵', '단과자', '옛날빵'],
    items: [flour('강력분', 100), liquid('물', 48), egg('달걀', 12), sugar('설탕', 18), fat('버터', 12), dairy('탈지분유', 3), salt(1.5), yeast('이스트', 1.8), other('팥앙금(필링)', 160)],
  },
  {
    id: 'R-16', name: '크림빵', nameEn: 'Custard Cream Bun', category: 'sweetbread',
    tags: ['커스터드', '단과자', '슈크림빵', '간식빵'],
    items: [flour('강력분', 100), liquid('물', 50), egg('달걀', 10), sugar('설탕', 16), fat('버터', 12), dairy('탈지분유', 3), salt(1.5), yeast('이스트', 1.8), other('커스터드 크림(필링)', 130)],
  },
  {
    id: 'R-17', name: '모카빵', nameEn: 'Mocha Bun', category: 'sweetbread',
    tags: ['커피빵', '단과자', '건포도', '비스킷토핑'],
    items: [flour('강력분', 100), liquid('물', 47), egg('달걀', 10), sugar('설탕', 15), fat('버터', 12), salt(1.8), yeast('이스트', 1.7), other('인스턴트 커피', 1.5), other('건포도', 15)],
  },
  {
    id: 'R-18', name: '시나몬롤', nameEn: 'Cinnamon Roll', category: 'sweetbread',
    tags: ['계피빵', '단과자', '롤빵', '브런치'],
    items: [flour('강력분', 100), liquid('우유', 52), egg('달걀', 12), sugar('설탕', 14), fat('버터', 15), salt(1.5), yeast('이스트', 1.6), sugar('황설탕(필링)', 25), other('시나몬가루(필링)', 2)],
  },
  {
    id: 'R-19', name: '소시지빵', nameEn: 'Sausage Bun', category: 'sweetbread',
    tags: ['조리빵', '피자빵', '햄빵', '간식빵'],
    items: [flour('강력분', 80), flour('중력분', 20), liquid('물', 52), egg('달걀', 8), sugar('설탕', 11), fat('버터', 9), salt(1.8), yeast('이스트', 1.6), other('소시지(필링)', 90)],
  },
  {
    id: 'R-20', name: '모닝빵', nameEn: 'Soft Dinner Roll', category: 'sweetbread',
    tags: ['디너롤', '버터롤', '부드러운빵', '미니버거'],
    items: [flour('강력분', 100), liquid('물', 50), egg('달걀', 12), sugar('설탕', 12), fat('버터', 15), dairy('탈지분유', 3), salt(1.8), yeast('이스트', 1.5)],
  },
  {
    id: 'R-21', name: '햄버거번', nameEn: 'Hamburger Bun', category: 'sweetbread',
    tags: ['버거빵', '조리빵', '참깨빵', '번'],
    items: [flour('강력분', 70), flour('중력분', 30), liquid('우유', 57), egg('달걀', 8), sugar('설탕', 10), fat('버터', 9), salt(1.8), yeast('이스트', 1.5)],
  },
  {
    id: 'R-22', name: '꽈배기 도넛', nameEn: 'Twisted Doughnut', category: 'sweetbread',
    tags: ['꽈배기', '도너츠', '튀김빵', '시장빵'],
    items: [flour('강력분', 80), flour('박력분', 20), liquid('물', 46), egg('달걀', 15), sugar('설탕', 12), fat('쇼트닝', 12), dairy('탈지분유', 3), salt(1.5), yeast('이스트', 1.6)],
  },
  {
    id: 'R-23', name: '멜론빵', nameEn: 'Melon Bun', category: 'sweetbread',
    tags: ['메론빵', '일본빵', '쿠키토핑', '단과자'],
    items: [flour('강력분', 100), liquid('물', 50), egg('달걀', 10), sugar('설탕', 12), fat('버터', 10), salt(1.5), yeast('이스트', 1.5), other('쿠키 반죽 토핑', 90)],
  },
  {
    id: 'R-24', name: '초코소라빵', nameEn: 'Chocolate Cream Cornet', category: 'sweetbread',
    tags: ['소라빵', '초콜릿', '크림빵', '간식빵'],
    items: [flour('강력분', 100), liquid('우유', 56), egg('달걀', 10), sugar('설탕', 14), fat('버터', 12), salt(1.5), yeast('이스트', 1.5), other('초콜릿 크림(필링)', 110)],
  },

  // ───── 케이크·스펀지 12 ─────
  {
    id: 'R-25', name: '파운드케이크', nameEn: 'Pound Cake', category: 'cake',
    tags: ['버터케이크', '구움과자', '선물용', '기본케이크'],
    items: [flour('박력분', 100), fat('버터', 100), sugar('설탕', 100), egg('달걀', 100), other('베이킹파우더', 1.5), salt(0.5)],
  },
  {
    id: 'R-26', name: '제누와즈', nameEn: 'Genoise', category: 'cake',
    tags: ['케이크시트', '공립법', '생크림케이크', '스펀지'],
    items: [flour('박력분', 100), egg('달걀', 170), sugar('설탕', 100), fat('버터', 20), liquid('우유', 15), other('바닐라익스트랙', 1)],
  },
  {
    id: 'R-27', name: '스펀지케이크', nameEn: 'Butter Sponge Cake', category: 'cake',
    tags: ['케이크시트', '별립법', '기본케이크', '생크림케이크'],
    items: [flour('박력분', 100), egg('달걀', 180), sugar('설탕', 120), fat('버터', 20), salt(1), other('바닐라익스트랙', 0.5)],
  },
  {
    id: 'R-28', name: '쉬폰케이크', nameEn: 'Chiffon Cake', category: 'cake',
    tags: ['시폰케이크', '머랭', '식용유케이크', '폭신한케이크'],
    items: [flour('박력분', 100), egg('달걀노른자', 50), egg('달걀흰자', 100), sugar('설탕', 130), fat('식용유', 40), liquid('물', 35), other('베이킹파우더', 2.5), salt(1)],
  },
  {
    id: 'R-29', name: '롤케이크', nameEn: 'Swiss Roll', category: 'cake',
    tags: ['젤리롤', '생크림롤', '케이크시트', '선물용'],
    items: [flour('박력분', 100), egg('달걀', 170), sugar('설탕', 130), sugar('물엿', 8), liquid('우유', 20), other('베이킹파우더', 0.5), salt(1)],
  },
  {
    id: 'R-30', name: '당근케이크', nameEn: 'Carrot Cake', category: 'cake',
    tags: ['캐롯케이크', '크림치즈', '호두', '시나몬'],
    items: [flour('중력분', 100), sugar('황설탕', 90), egg('달걀', 80), fat('식용유', 75), other('당근', 120), other('호두', 30), other('시나몬가루', 2), other('베이킹소다', 1.5), salt(1)],
  },
  {
    id: 'R-31', name: '수플레 치즈케이크', nameEn: 'Souffle Cheesecake', category: 'cake',
    tags: ['치즈케이크', '크림치즈', '일본식케이크', '중탕'],
    items: [flour('박력분', 100), dairy('크림치즈', 500), liquid('우유', 200), fat('버터', 100), egg('달걀노른자', 170), egg('달걀흰자', 330), sugar('설탕', 200), other('레몬즙', 20)],
  },
  {
    id: 'R-32', name: '데블스푸드 케이크', nameEn: "Devil's Food Cake", category: 'cake',
    tags: ['초콜릿케이크', '초코케이크', '코코아', '레이어케이크'],
    items: [flour('박력분', 100), sugar('설탕', 110), fat('쇼트닝', 50), egg('달걀', 55), liquid('물', 100), dairy('탈지분유', 11), other('코코아가루', 20), other('베이킹파우더', 3), salt(2)],
  },
  {
    id: 'R-33', name: '레드벨벳케이크', nameEn: 'Red Velvet Cake', category: 'cake',
    tags: ['버터밀크', '크림치즈', '레이어케이크', '컵케이크'],
    items: [flour('박력분', 100), sugar('설탕', 110), fat('식용유', 55), egg('달걀', 40), dairy('버터밀크', 95), other('코코아가루', 6), other('식용색소(빨강)', 2), other('베이킹소다', 1.5), salt(1)],
  },
  {
    id: 'R-34', name: '카스텔라', nameEn: 'Castella', category: 'cake',
    tags: ['카스테라', '꿀케이크', '나가사키', '간식'],
    items: [flour('강력분', 100), egg('달걀', 200), sugar('설탕', 110), sugar('꿀', 20), liquid('우유', 20)],
  },
  {
    id: 'R-35', name: '브라우니', nameEn: 'Fudge Brownie', category: 'cake',
    tags: ['초콜릿', '꾸덕한케이크', '사각팬', '호두'],
    items: [flour('박력분', 100), other('다크초콜릿', 200), fat('버터', 150), sugar('설탕', 200), egg('달걀', 150), other('코코아가루', 25), other('호두', 60), salt(1.5)],
  },
  {
    id: 'R-36', name: '바나나케이크', nameEn: 'Banana Bread Cake', category: 'cake',
    tags: ['바나나브레드', '파운드팬', '홈베이킹', '간식'],
    items: [flour('중력분', 100), other('바나나', 120), sugar('황설탕', 60), fat('버터', 45), egg('달걀', 45), other('베이킹소다', 1.5), other('시나몬가루', 0.5), salt(1)],
  },

  // ───── 쿠키·구움과자 12 ─────
  {
    id: 'R-37', name: '쇼트브레드 쿠키', nameEn: 'Shortbread Cookie', category: 'cookie',
    tags: ['버터쿠키', '스코틀랜드', '바삭한쿠키', '선물용'],
    items: [flour('박력분', 100), fat('버터', 67), sugar('설탕', 33), salt(0.8)],
  },
  {
    id: 'R-38', name: '초코칩 쿠키', nameEn: 'Chocolate Chip Cookie', category: 'cookie',
    tags: ['초콜릿칩', '아메리칸쿠키', '르뱅쿠키', '간식'],
    items: [flour('중력분', 100), fat('버터', 75), sugar('백설탕', 45), sugar('황설탕', 50), egg('달걀', 35), other('초콜릿칩', 100), other('바닐라익스트랙', 1.5), other('베이킹소다', 1.5), salt(1.5)],
  },
  {
    id: 'R-39', name: '버터쿠키', nameEn: 'Piped Butter Cookie', category: 'cookie',
    tags: ['짤주머니쿠키', '덴마크쿠키', '기본쿠키', '선물용'],
    items: [flour('박력분', 100), fat('버터', 70), sugar('설탕', 50), egg('달걀', 30), salt(1), other('바닐라익스트랙', 0.5)],
  },
  {
    id: 'R-40', name: '마들렌', nameEn: 'Madeleine', category: 'cookie',
    tags: ['구움과자', '레몬', '조개모양', '프랑스과자'],
    items: [flour('박력분', 100), fat('버터', 100), sugar('설탕', 100), egg('달걀', 100), other('베이킹파우더', 2), other('레몬제스트', 1), salt(0.5)],
  },
  {
    id: 'R-41', name: '휘낭시에', nameEn: 'Financier', category: 'cookie',
    tags: ['피낭시에', '구움과자', '태운버터', '아몬드', '프랑스과자'],
    items: [flour('박력분', 50), flour('아몬드가루', 50), fat('버터', 130), sugar('설탕', 120), egg('달걀흰자', 130), sugar('꿀', 10), salt(1)],
  },
  {
    id: 'R-42', name: '말차 피낭시에', nameEn: 'Matcha Financier', category: 'cookie',
    tags: ['휘낭시에', '녹차', '구움과자', '아몬드', '프랑스과자'],
    items: [flour('박력분', 45), flour('아몬드가루', 55), fat('버터', 125), sugar('설탕', 125), egg('달걀흰자', 130), sugar('꿀', 10), other('말차가루', 6), salt(1)],
  },
  {
    id: 'R-43', name: '다쿠아즈', nameEn: 'Dacquoise', category: 'cookie',
    tags: ['머랭과자', '아몬드', '버터크림', '구움과자'],
    items: [flour('아몬드가루', 80), flour('박력분', 20), egg('달걀흰자', 134), sugar('설탕', 40), sugar('슈거파우더', 67)],
  },
  {
    id: 'R-44', name: '스노볼 쿠키', nameEn: 'Snowball Cookie', category: 'cookie',
    tags: ['눈송이쿠키', '피칸', '아몬드', '크리스마스'],
    items: [flour('박력분', 70), flour('아몬드가루', 30), fat('버터', 70), sugar('슈거파우더', 30), other('피칸', 25), salt(0.5)],
  },
  {
    id: 'R-45', name: '오트밀 쿠키', nameEn: 'Oatmeal Raisin Cookie', category: 'cookie',
    tags: ['귀리', '건포도', '건강간식', '아메리칸쿠키'],
    items: [flour('중력분', 100), fat('버터', 80), sugar('황설탕', 90), egg('달걀', 40), other('오트밀', 100), other('건포도', 60), other('시나몬가루', 1), other('베이킹소다', 1.5), salt(1)],
  },
  {
    id: 'R-46', name: '진저브레드 쿠키', nameEn: 'Gingerbread Cookie', category: 'cookie',
    tags: ['생강쿠키', '진저맨', '크리스마스', '모양쿠키'],
    items: [flour('중력분', 100), fat('버터', 35), sugar('황설탕', 35), sugar('당밀', 45), egg('달걀', 15), other('생강가루', 2), other('시나몬가루', 2), other('베이킹소다', 1), salt(0.8)],
  },
  {
    id: 'R-47', name: '아몬드 비스코티', nameEn: 'Almond Biscotti', category: 'cookie',
    tags: ['이탈리아과자', '두번굽기', '커피과자', '견과류'],
    items: [flour('중력분', 100), sugar('설탕', 60), egg('달걀', 50), fat('버터', 20), other('통아몬드', 50), other('베이킹파우더', 2), salt(1)],
  },
  {
    id: 'R-48', name: '플레인 스콘', nameEn: 'Plain Scone', category: 'cookie',
    tags: ['영국과자', '브런치', '티타임', '퀵브레드'],
    items: [flour('중력분', 100), fat('버터', 30), sugar('설탕', 12), liquid('우유', 45), egg('달걀', 10), other('베이킹파우더', 4), salt(1)],
  },

  // ───── 타르트·페이스트리 12 ─────
  {
    id: 'R-49', name: '에그타르트', nameEn: 'Egg Tart', category: 'tart',
    tags: ['포르투갈', '홍콩디저트', '커스터드', '달걀'],
    items: [flour('박력분', 100), fat('버터', 60), liquid('물', 20), salt(1), egg('달걀노른자(필링)', 50), dairy('생크림(필링)', 100), dairy('우유(필링)', 60), sugar('설탕(필링)', 45)],
  },
  {
    id: 'R-50', name: '과일 타르트', nameEn: 'Fresh Fruit Tart', category: 'tart',
    tags: ['딸기타르트', '생과일', '커스터드', '타르트지'],
    items: [flour('박력분', 100), fat('버터', 50), sugar('슈거파우더', 40), egg('달걀', 20), salt(0.5), other('커스터드 크림(필링)', 100), other('생과일(필링)', 120)],
  },
  {
    id: 'R-51', name: '레몬 타르트', nameEn: 'Lemon Tart', category: 'tart',
    tags: ['레몬커드', '상큼한디저트', '타르트지', '프랑스과자'],
    items: [flour('박력분', 100), fat('버터', 50), sugar('슈거파우더', 40), egg('달걀', 20), salt(0.5), other('레몬즙(필링)', 50), egg('달걀(필링)', 80), sugar('설탕(필링)', 65), fat('버터(필링)', 50)],
  },
  {
    id: 'R-52', name: '호두파이', nameEn: 'Walnut Pie', category: 'tart',
    tags: ['견과류', '파이지', '명절선물', '시나몬'],
    items: [flour('중력분', 100), fat('버터', 40), liquid('물', 25), salt(1.5), other('호두(필링)', 90), egg('달걀(필링)', 100), sugar('설탕(필링)', 45), sugar('물엿(필링)', 90), other('시나몬가루(필링)', 1)],
  },
  {
    id: 'R-53', name: '애플파이', nameEn: 'Apple Pie', category: 'tart',
    tags: ['사과파이', '파이지', '시나몬', '가을디저트'],
    items: [flour('중력분', 100), fat('버터', 55), liquid('물', 33), sugar('설탕', 3), salt(1.5), other('사과(필링)', 250), sugar('설탕(필링)', 45), other('시나몬가루(필링)', 1)],
  },
  {
    id: 'R-54', name: '키슈 로렌', nameEn: 'Quiche Lorraine', category: 'tart',
    tags: ['키쉬', '식사용', '베이컨', '브런치'],
    items: [flour('중력분', 100), fat('버터', 50), liquid('물', 25), salt(1.5), egg('달걀(필링)', 80), dairy('생크림(필링)', 120), other('베이컨(필링)', 60), dairy('그뤼에르 치즈(필링)', 50)],
  },
  {
    id: 'R-55', name: '크루아상', nameEn: 'Croissant', category: 'tart',
    tags: ['크로와상', '페이스트리', '버터', '프랑스빵', '접기반죽'],
    items: [flour('강력분', 80), flour('박력분', 20), liquid('물', 50), sugar('설탕', 11), fat('버터(반죽)', 5), dairy('탈지분유', 3), salt(2), yeast('이스트', 2), fat('버터(충전용)', 50)],
  },
  {
    id: 'R-56', name: '데니시 페이스트리', nameEn: 'Danish Pastry', category: 'tart',
    tags: ['데니쉬', '페스츄리', '접기반죽', '과일토핑'],
    items: [flour('강력분', 80), flour('박력분', 20), liquid('물', 43), egg('달걀', 15), sugar('설탕', 15), fat('버터(반죽)', 10), salt(2), yeast('이스트', 2.2), fat('버터(충전용)', 50)],
  },
  {
    id: 'R-57', name: '뺑 오 쇼콜라', nameEn: 'Pain au Chocolat', category: 'tart',
    tags: ['팽오쇼콜라', '초콜릿', '페이스트리', '접기반죽'],
    items: [flour('프랑스밀가루(T55)', 100), liquid('우유', 54), sugar('설탕', 12), fat('버터(반죽)', 5), salt(2), yeast('이스트', 2), fat('버터(충전용)', 50), other('초콜릿 스틱(필링)', 30)],
  },
  {
    id: 'R-58', name: '퍼프 페이스트리', nameEn: 'Puff Pastry', category: 'tart',
    tags: ['퍼프', '파이지', '접기반죽', '무발효'],
    items: [flour('강력분', 50), flour('박력분', 50), liquid('물', 50), fat('버터(반죽)', 10), salt(1.5), fat('버터(충전용)', 80)],
  },
  {
    id: 'R-59', name: '슈', nameEn: 'Choux Puff', category: 'tart',
    tags: ['슈크림', '크림퍼프', '커스터드', '프랑스과자'],
    items: [flour('중력분', 100), liquid('물', 125), fat('버터', 100), egg('달걀', 200), salt(1), other('커스터드 크림(필링)', 300)],
  },
  {
    id: 'R-60', name: '에클레어', nameEn: 'Eclair', category: 'tart',
    tags: ['슈반죽', '초콜릿', '커스터드', '프랑스과자'],
    items: [flour('박력분', 100), liquid('물', 80), liquid('우유', 80), fat('버터', 75), egg('달걀', 160), sugar('설탕', 3), salt(1.5), other('커스터드 크림(필링)', 250), other('초콜릿 글레이즈', 60)],
  },
];
