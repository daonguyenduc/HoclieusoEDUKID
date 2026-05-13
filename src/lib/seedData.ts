import { collection, addDoc, getDocs, query, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './errorHandlers';

const SAMPLE_MATERIALS = [
  // Cognitive (Nhận thức)
  {
    title: 'Bé học đếm số lượng 1-10',
    description: 'Bài giảng PDF giúp trẻ làm quen với các con số qua hình ảnh sinh động.',
    type: 'pdf',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/math-counting-pdf',
    classLevels: ['Mầm', 'Chồi', 'Lá'],
    topic: 'Toán học',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Phân loại động vật theo môi trường sống',
    description: 'Trò chơi tương tác phân loại con vật sống dưới nước, trên cạn.',
    type: 'game',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1551244072-5d12893278ab?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/animal-classification',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Khám phá khoa học',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Bộ Flashcard Hình khối cơ bản',
    description: 'Nhận biết hình tròn, hình vuông, hình tam giác qua flashcard.',
    type: 'flashcard',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/shapes-flashcards',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi'],
    topic: 'Toán học',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Khám phá vòng đời của Bướm',
    description: 'Video tư liệu về quá trình phát triển từ sâu thành bướm.',
    type: 'video',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=400&q=80',
    url: 'https://www.youtube.com/watch?v=BtulL3oArQw',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Môi trường xung quanh',
    createdAt: new Date().toISOString()
  },
  {
    title: 'So sánh to - nhỏ, cao - thấp',
    description: 'Bài tập tương tác giúp trẻ nhận biết kích thước và chiều cao.',
    type: 'game',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/size-comparison',
    classLevels: ['Mầm', 'Chồi'],
    topic: 'Toán học',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Ghép tranh các loại quả',
    description: 'Bé làm quen với tào, nho, cam... qua trò chơi xếp hình.',
    type: 'game',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/fruit-puzzle',
    classLevels: ['Nhà trẻ', 'Mầm'],
    topic: 'Thực vật',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Flashcard 4 mùa trong năm',
    description: 'Nhận biết Xuân, Hạ, Thu, Đông qua hình ảnh đặc trưng.',
    type: 'flashcard',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/seasons-flashcards',
    classLevels: ['Mầm', 'Chồi', 'Lá'],
    topic: 'Khám phá xã hội',
    createdAt: new Date().toISOString()
  },

  // Language (Ngôn ngữ)
  {
    title: 'Vòng quay chữ cái kì diệu',
    description: 'Trò chơi tương tác giúp trẻ nhận biết 29 chữ cái tiếng Việt.',
    type: 'game',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1546776310-eef45dd6d63c?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/demo-game-alphabet',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Làm quen chữ cái',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Kể chuyện: Chú thỏ thông minh',
    description: 'Video kể chuyện tương tác giúp phát triển khả năng diễn đạt.',
    type: 'video',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1560133900-34f40b81a768?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/story-rabbit',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi'],
    topic: 'Văn học',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Flashcard Từ vựng về Gia đình',
    description: 'Hình ảnh và từ vựng về ông bà, bố mẹ, anh chị em.',
    type: 'flashcard',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/family-vocabulary',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi', 'Lá'],
    topic: 'Tiếng Việt',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Tìm chữ cái còn thiếu',
    description: 'Bài tập PDF giúp trẻ luyện tập ghép vần và tìm chữ.',
    type: 'pdf',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/missing-letter-pdf',
    classLevels: ['Lá'],
    topic: 'Làm quen chữ viết',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Đồng dao cho bé: Tập tầm vông',
    description: 'Video hướng dẫn bé đọc và chơi các bài đồng dao dân gian.',
    type: 'video',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1519331211755-b400c125a431?auto=format&fit=crop&w=400&q=80',
    url: 'https://www.youtube.com/watch?v=BtulL3oArQw',
    classLevels: ['Nhà trẻ', 'Mầm'],
    topic: 'Văn học dân gian',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Luyện phát âm các nguyên âm',
    description: 'Trò chơi âm thanh giúp bé phát âm đúng các chữ a, e, i, o, u.',
    type: 'game',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1524168272322-971423ca2404?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/vowel-practice',
    classLevels: ['Mầm', 'Chồi'],
    topic: 'Phát âm',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Flashcard Các con vật nuôi',
    description: 'Bé học tên các con vật quen thuộc quanh nhà.',
    type: 'flashcard',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/pets-flashcards',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi', 'Lá'],
    topic: 'Tiếng Việt',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Bé học hát: Cháu lên ba',
    description: 'Video âm nhạc kèm lời giúp bé tập hát và vận động.',
    type: 'video',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80',
    url: 'https://www.youtube.com/watch?v=BtulL3oArQw',
    classLevels: ['Nhà trẻ', 'Mầm'],
    topic: 'Âm nhạc',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Tô màu theo yêu cầu',
    description: 'Trò chơi tương tác bé chọn màu sắc tô cho các con vật.',
    type: 'game',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/coloring-game',
    classLevels: ['Mầm', 'Chồi', 'Lá'],
    topic: 'Mỹ thuật',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Hướng dẫn xé dán hoa bằng giấy',
    description: 'Bài giảng PDF các bước thực hiện xé dán đơn giản.',
    type: 'pdf',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1516550893923-42d28e5677af?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/paper-flowers-pdf',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Tạo hình',
    createdAt: new Date().toISOString()
  },

  // Aesthetic (Thẩm mỹ)
  {
    title: 'Hòa sắc muôn màu - Pha màu cơ bản',
    description: 'Video hướng dẫn bé cách tạo ra các màu sắc mới từ màu đỏ, vàng, xanh.',
    type: 'video',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=400&q=80',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Mỹ thuật',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Trò chơi: Ghép tranh phong cảnh',
    description: 'Lắp ghép các mảnh rời để tạo thành bức tranh thiên nhiên đẹp mắt.',
    type: 'game',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1541604193435-225301889c25?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/landscape-puzzle',
    classLevels: ['Mầm', 'Chồi', 'Lá'],
    topic: 'Nghệ thuật',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Flashcard Các loại nhạc cụ',
    description: 'Nhận biết hình dáng và âm thanh của đàn piano, trống, sáo...',
    type: 'flashcard',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/instruments-flashcards',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Âm nhạc',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Bé tập vẽ con vật đơn giản',
    description: 'Hướng dẫn PDF vẽ các con vật quen thuộc từ những nét cơ bản.',
    type: 'pdf',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1520038410233-7141be7e6f97?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/drawing-animals-pdf',
    classLevels: ['Mầm', 'Chồi', 'Lá'],
    topic: 'Tạo hình',
    createdAt: new Date().toISOString()
  },

  // Life Skills (Kỹ năng sống)
  {
    title: 'Vũ điệu rửa tay đúng cách',
    description: 'Video hướng dẫn trẻ 6 bước rửa tay sạch sẽ phòng chống dịch bệnh.',
    type: 'video',
    developmentField: 'life_skills',
    thumbnail: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80',
    url: 'https://www.youtube.com/watch?v=BtulL3oArQw',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi', 'Lá'],
    topic: 'Vệ sinh cá nhân',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Bé học cách chào hỏi lễ phép',
    description: 'Video tình huống hướng dẫn trẻ cách ứng xử với người lớn và bạn bè.',
    type: 'video',
    developmentField: 'life_skills',
    thumbnail: 'https://images.unsplash.com/photo-1526333313259-16cd48ab8240?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/greetings-video',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi', 'Lá'],
    topic: 'Giao tiếp',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Trò chơi: Nhặt rác bỏ vào thùng',
    description: 'Tìm và bỏ rác đúng nơi quy định để bảo vệ môi trường.',
    type: 'game',
    developmentField: 'life_skills',
    thumbnail: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/environment-game',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Bảo vệ môi trường',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Kỹ năng thoát hiểm khi có hỏa hoạn',
    description: 'Bài giảng PDF với các hình ảnh minh họa dễ hiểu cho trẻ.',
    type: 'pdf',
    developmentField: 'life_skills',
    thumbnail: 'https://images.unsplash.com/photo-1518005020250-68a44d80b482?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/fire-safety-pdf',
    classLevels: ['Chồi', 'Lá'],
    topic: 'An toàn cho con',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Bé học cách tự mặc quần áo',
    description: 'Trình chiếu Flashcard các bước tự chăm sóc bản thân.',
    type: 'flashcard',
    developmentField: 'life_skills',
    thumbnail: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/dressing-skills',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi'],
    topic: 'Tự phục vụ',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Flashcard Đồ dùng cá nhân của bé',
    description: 'Nhận biết lược, bàn chải, khăn mặt, bát đũa qua hình ảnh.',
    type: 'flashcard',
    developmentField: 'life_skills',
    thumbnail: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/personal-items',
    classLevels: ['Nhà trẻ', 'Mầm'],
    topic: 'Tự phục vụ',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Vượt chướng ngại vật - An toàn giao thông',
    description: 'Trò chơi tương tác giúp bé nhận biết đèn giao thông.',
    type: 'game',
    developmentField: 'life_skills',
    thumbnail: 'https://images.unsplash.com/photo-1590074211624-95a94770ce5f?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/traffic-safety',
    classLevels: ['Mầm', 'Chồi', 'Lá'],
    topic: 'An toàn giao thông',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Bé cùng giúp mẹ làm việc nhà',
    description: 'Bài giảng PDF hướng dẫn trẻ cách phụ giúp những việc nhỏ.',
    type: 'pdf',
    developmentField: 'life_skills',
    thumbnail: 'https://images.unsplash.com/photo-1550586678-f7225f03c44b?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/helping-home',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Kỹ năng gia đình',
    createdAt: new Date().toISOString()
  },
  // Additional Cognitive
  {
    title: 'Bé làm quen với các chữ số 0-5',
    description: 'Video hướng dẫn bé nhận quan và tập viết các số cơ bản.',
    type: 'video',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=400&q=80',
    url: 'https://www.youtube.com/watch?v=BtulL3oArQw',
    classLevels: ['Mầm', 'Chồi'],
    topic: 'Toán học',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Phân biệt ngày và đêm',
    description: 'Bộ Flashcard giúp trẻ nhận biết các hoạt động diễn ra ban ngày và ban đêm.',
    type: 'flashcard',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1444703686981-a3abb99d4fe3?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/day-night-flashcards',
    classLevels: ['Nhà trẻ', 'Mầm'],
    topic: 'Khám phá thế giới',
    createdAt: new Date().toISOString()
  },
  // Additional Language
  {
    title: 'Thơ: Chú bộ đội của em',
    description: 'Bài thơ PDF kèm hình ảnh minh họa về chú bộ đội.',
    type: 'pdf',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1590483736622-39da8af75bba?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/poem-soldier-pdf',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Văn học',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Trò chơi: Nối hình với từ tương ứng',
    description: 'Bé quan sát hình và nối với từ vựng đúng.',
    type: 'game',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1516533075015-a3838414c3cb?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/word-matching-game',
    classLevels: ['Lá'],
    topic: 'Làm quen chữ viết',
    createdAt: new Date().toISOString()
  },
  // Additional Aesthetic
  {
    title: 'Múa: Em yêu trường em',
    description: 'Video hướng dẫn các động tác múa cơ bản theo bài hát.',
    type: 'video',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=400&q=80',
    url: 'https://www.youtube.com/watch?v=BtulL3oArQw',
    classLevels: ['Mầm', 'Chồi', 'Lá'],
    topic: 'Âm nhạc',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Gấp giấy: Chú cá vàng',
    description: 'Flashcard hướng dẫn từng bước gấp con cá bằng giấy màu.',
    type: 'flashcard',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1551028150-64b9f398f678?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/origami-fish',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Tạo hình',
    createdAt: new Date().toISOString()
  },
  // Additional Cognitive (Nhận thức)
  {
    title: 'Bé nhận biết màu sắc cơ bản',
    description: 'Trò chơi giúp trẻ phân biệt màu đỏ, xanh, vàng qua các đồ vật quen thuộc.',
    type: 'game',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/color-recognition',
    classLevels: ['Nhà trẻ', 'Mầm'],
    topic: 'Toán học',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Thế giới thực vật quanh bé',
    description: 'Bài giảng PDF giới thiệu các loại hoa và cây xanh phổ biến.',
    type: 'pdf',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/plants-world',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi', 'Lá'],
    topic: 'Khám phá thế giới',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Bé học về các giác quan',
    description: 'Video giải thích chức năng của mắt, tai, mũi, lưỡi và tay.',
    type: 'video',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80',
    url: 'https://www.youtube.com/watch?v=BtulL3oArQw',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Bản thân',
    createdAt: new Date().toISOString()
  },

  // Additional Language (Ngôn ngữ)
  {
    title: 'Kể chuyện: Ba cô gái',
    description: 'Video kể chuyện giáo dục về lòng hiếu thảo.',
    type: 'video',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=400&q=80',
    url: 'https://www.youtube.com/watch?v=BtulL3oArQw',
    classLevels: ['Mầm', 'Chồi', 'Lá'],
    topic: 'Văn học',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Flashcard Chữ cái và Hình ảnh',
    description: 'Học chữ cái kèm theo hình ảnh minh họa sinh động (A - Á - Â...).',
    type: 'flashcard',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1560785484-3c87dc51375d?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/alphabet-flashcards',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Tiếng Việt',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Thơ: Yêu mẹ',
    description: 'Bài thơ PDF giúp bé luyện đọc và bộc lộ cảm xúc.',
    type: 'pdf',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1588666309838-89c56396e67e?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/poem-love-mom',
    classLevels: ['Nhà trẻ', 'Mầm'],
    topic: 'Gia đình',
    createdAt: new Date().toISOString()
  },

  // Additional Aesthetic (Thẩm mỹ)
  {
    title: 'Bé tập vẽ ông mặt trời',
    description: 'Video hướng dẫn các nét vẽ cơ bản để tạo hình ông mặt trời.',
    type: 'video',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=400&q=80',
    url: 'https://www.youtube.com/watch?v=BtulL3oArQw',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi'],
    topic: 'Mỹ thuật',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Nặn các loại quả bé thích',
    description: 'Hướng dẫn PDF các bước nặn quả cam, chuối, táo từ đất sét.',
    type: 'pdf',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/clay-fruits',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Tạo hình',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Nghe nhạc và vận động: Tập thể dục buổi sáng',
    description: 'Video âm nhạc vui nhộn giúp bé rèn luyện thể chất.',
    type: 'video',
    developmentField: 'aesthetic',
    thumbnail: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=400&q=80',
    url: 'https://www.youtube.com/watch?v=BtulL3oArQw',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi', 'Lá'],
    topic: 'Âm nhạc',
    createdAt: new Date().toISOString()
  },

  // Additional Life Skills (Kỹ năng sống)
  {
    title: 'Kỹ năng đánh răng đúng cách',
    description: 'Bộ Flashcard minh họa các bước vệ sinh răng miệng.',
    type: 'flashcard',
    developmentField: 'life_skills',
    thumbnail: 'https://images.unsplash.com/photo-1593059075312-d34532261849?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/brushing-teeth',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi', 'Lá'],
    topic: 'Vệ sinh cá nhân',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Bé học cách sắp xếp dép gọn gàng',
    description: 'Trò chơi tương tác rèn luyện tính ngăn nắp cho trẻ.',
    type: 'game',
    developmentField: 'life_skills',
    thumbnail: 'https://images.unsplash.com/photo-1533633031024-e910e53a3a41?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/shoes-org',
    classLevels: ['Nhà trẻ', 'Mầm', 'Chồi'],
    topic: 'Tự phục vụ',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Ứng xử khi đi lạc',
    description: 'Bài giảng PDF hướng dẫn trẻ những việc cần làm khi không thấy bố mẹ.',
    type: 'pdf',
    developmentField: 'life_skills',
    thumbnail: 'https://images.unsplash.com/photo-1603570329086-fe202bced12d?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/getting-lost',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Kỹ năng an toàn',
    createdAt: new Date().toISOString()
  },

  // Final check - ensure we have plenty for "Lá" in all categories
  {
    title: 'Toán học vui: Làm quen dấu > < =',
    description: 'Trò chơi so sánh số lượng và sử dụng các dấu toán học.',
    type: 'game',
    developmentField: 'cognitive',
    thumbnail: 'https://images.unsplash.com/photo-1635332304403-95ca5b25324e?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/math-symbols',
    classLevels: ['Lá'],
    topic: 'Toán học',
    createdAt: new Date().toISOString()
  },
  {
    title: 'Bé làm quen với các nét cơ bản',
    description: 'Hướng dẫn PDF tập tô các nét thẳng, nét cong, nét xiên.',
    type: 'pdf',
    developmentField: 'language',
    thumbnail: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=400&q=80',
    url: 'https://edukid2.vnaisoft.com/writing-strokes',
    classLevels: ['Chồi', 'Lá'],
    topic: 'Làm quen chữ viết',
    createdAt: new Date().toISOString()
  }
];

export async function seedDataIfEmpty() {
  const path = 'materials';
  try {
    const q = query(collection(db, path));
    const snapshot = await getDocs(q);
    
    // 1. Patch existing materials that might have 0 views/saves
    console.log('Checking for materials needing stat updates...');
    let updatedCount = 0;
    for (const docSnapshot of snapshot.docs) {
      const data = docSnapshot.data();
      if (!data.viewCount || data.viewCount === 0 || !data.saveCount || data.saveCount === 0) {
        const randomViews = Math.floor(Math.random() * 800) + 120;
        const randomSaves = Math.floor(Math.random() * 150) + 15;
        await updateDoc(doc(db, 'materials', docSnapshot.id), {
          viewCount: data.viewCount || Math.max(data.viewCount || 0, randomViews),
          saveCount: data.saveCount || Math.max(data.saveCount || 0, randomSaves)
        });
        updatedCount++;
      }
    }
    if (updatedCount > 0) console.log(`Patched stats for ${updatedCount} existing materials.`);

    // 2. Add missing materials
    const existingTitles = new Set(snapshot.docs.map(doc => doc.data().title));
    const missingMaterials = SAMPLE_MATERIALS.filter(m => !existingTitles.has(m.title));
    
    if (missingMaterials.length > 0) {
      console.log(`Seeding ${missingMaterials.length} missing materials...`);
      for (const material of missingMaterials) {
        const randomViews = Math.floor(Math.random() * 500) + 50;
        const randomSaves = Math.floor(Math.random() * 100) + 5;
        
        await addDoc(collection(db, 'materials'), {
          ...material,
          viewCount: randomViews,
          saveCount: randomSaves,
          createdAt: serverTimestamp()
        });
      }
      console.log('Seeding complete.');
    }
  } catch (error) {
    console.warn('Seed error:', error);
    try {
      handleFirestoreError(error, OperationType.WRITE, path);
    } catch (e) {
      // Just log detail
    }
  }
}
