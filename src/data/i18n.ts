import { Language } from '../types/booth';

export const COPY: Record<
  Language,
  {
    subtitle: string;
    techStackBtn: string;
    cameraStart: string;
    cameraActive: string;
    cameraOff: string;
    startSession: string;
    capturing: string;
    retaking: string;
    tryDemo: string;
    uploadPhotos: string;
    mirror: string;
    skeleton: string;
    faceMeshDebug: string;
    aiStudioTitle: string;
    bgSectionTitle: string;
    arSectionTitle: string;
    aiLoading: string;
    facesBadge: (n: number) => string;
    soundOn: string;
    soundOff: string;
    shotsMode4: string;
    shotsMode8: string;
    timerLabel: string;
    instant: string;
    emptyCameraTitle: string;
    emptyCameraDesc: string;
    gestureWaiting: string;
    gestureHoldPalm: string;
    gestureHoldPeace: string;
    gestureReady: string;
    gestureUnavailable: string;
    filtersTitle: string;
    yourShots: string;
    shotEmpty: string;
    retake: string;
    delete: string;
    moveLeft: string;
    moveRight: string;
    frameStudio: string;
    artworkFrames: string;
    designerFrames: string;
    importPng: string;
    captionLabel: string;
    captionPlaceholder: string;
    showDate: string;
    downloadHd: string;
    copyImage: string;
    copied: string;
    resetAll: string;
    spaceHint: string;
    statusInitial: string;
    statusCameraReady: string;
    statusCameraError: string;
    statusPreparing: (i: number, total: number) => string;
    statusCaptured: (i: number, total: number) => string;
    statusComplete: string;
    statusDemoLoaded: string;
    statusUploaded: (n: number, total: number) => string;
    statusFrameImported: string;
    statusDownloaded: string;
    statusCopied: string;
    statusCopyFailed: string;
    statusReset: string;
    aboutTitle: string;
    aboutTagline: string;
    aboutPrivacy: string;
    aboutClose: string;
  }
> = {
  vi: {
    subtitle: '인생네컷 — Photo Booth AI nhận diện cử chỉ tay',
    techStackBtn: 'Kiến trúc & Tech',
    cameraStart: 'Bật Camera',
    cameraActive: 'Đang bật Camera',
    cameraOff: 'Tắt Camera',
    startSession: 'Bắt đầu chụp',
    capturing: 'Đang chụp...',
    retaking: 'Đang chụp lại...',
    tryDemo: 'Thử ảnh mẫu',
    uploadPhotos: 'Tải ảnh lên',
    mirror: 'Lật gương',
    skeleton: 'Xương tay 21',
    faceMeshDebug: 'Lưới mặt 468',
    aiStudioTitle: 'AI Computer Vision Studio',
    bgSectionTitle: 'AI Tách nền (Selfie Segmentation)',
    arSectionTitle: 'AR Sticker khuôn mặt (468 Face Mesh)',
    aiLoading: 'Đang tải mô hình AI...',
    facesBadge: (n) => `${n} khuôn mặt`,
    soundOn: 'Âm thanh',
    soundOff: 'Tắt tiếng',
    shotsMode4: '4 ảnh',
    shotsMode8: '8 ảnh',
    timerLabel: 'Hẹn giờ',
    instant: 'Ngay',
    emptyCameraTitle: 'Bật Camera để vào phòng chụp',
    emptyCameraDesc: 'Hoặc bấm “Thử ảnh mẫu” / “Tải ảnh lên” để trải nghiệm ngay mà không cần webcam.',
    gestureWaiting: 'Đang tải AI nhận diện tay...',
    gestureHoldPalm: 'Giữ bàn tay mở để chụp...',
    gestureHoldPeace: 'Giữ ký hiệu ✌️ để chụp...',
    gestureReady: 'Giơ bàn tay ✋ hoặc ✌️ giữ 1 giây để tự động chụp',
    gestureUnavailable: 'Chế độ chụp thủ công (phím Space)',
    filtersTitle: 'Bộ lọc màu thời gian thực',
    yourShots: 'Khay ảnh đã chụp',
    shotEmpty: 'Trống',
    retake: 'Chụp lại',
    delete: 'Xoá',
    moveLeft: 'Dịch trái',
    moveRight: 'Dịch phải',
    frameStudio: 'Xưởng ghép khung & Xuất ảnh',
    artworkFrames: 'Khung nghệ thuật',
    designerFrames: 'Khung Studio',
    importPng: 'Import PNG',
    captionLabel: 'Dòng chữ chân khung',
    captionPlaceholder: 'Nhập kỷ niệm của bạn...',
    showDate: 'In ngày chụp',
    downloadHd: 'Tải ảnh HD PNG',
    copyImage: 'Sao chép',
    copied: 'Đã chép!',
    resetAll: 'Làm mới',
    spaceHint: 'Mẹo: Bấm phím Space để chụp nhanh',
    statusInitial: 'Bật camera để chụp bằng cử chỉ tay (✋ / ✌️), hoặc dùng “Thử ảnh mẫu” để xem trước ngay.',
    statusCameraReady: 'Camera đã sẵn sàng! Giơ bàn tay mở ✋ hoặc ký hiệu ✌️ trong 1 giây, hoặc bấm Bắt đầu chụp.',
    statusCameraError: 'Không thể mở camera. Hãy cấp quyền truy cập camera (cần HTTPS hoặc localhost) hoặc dùng ảnh tải lên.',
    statusPreparing: (i, total) => `Chuẩn bị tạo dáng — ảnh ${i}/${total}...`,
    statusCaptured: (i, total) => `Đã chụp xong ${i}/${total} ảnh!`,
    statusComplete: 'Hoàn tất phiên chụp! Chọn khung, chỉnh chữ rồi bấm Tải ảnh HD PNG.',
    statusDemoLoaded: 'Đã nạp bộ ảnh mẫu! Bạn có thể đổi khung, đổi bộ lọc hoặc tải ảnh HD ngay.',
    statusUploaded: (n, total) => `Đã thêm ảnh từ thiết bị (${n}/${total}).`,
    statusFrameImported: 'Đã import khung PNG tùy chỉnh và áp dụng ngay.',
    statusDownloaded: 'Đã xuất và tải xuống dải ảnh PNG độ phân giải cao!',
    statusCopied: 'Đã sao chép ảnh vào clipboard!',
    statusCopyFailed: 'Trình duyệt không hỗ trợ sao chép ảnh trực tiếp. Hãy dùng nút Tải ảnh HD.',
    statusReset: 'Đã làm mới phiên chụp.',
    aboutTitle: 'CutLab Studio — Portfolio Case Study',
    aboutTagline: 'Ứng dụng Photo Booth Hàn Quốc (인생네컷) chạy 100% trên trình duyệt với Computer Vision thời gian thực.',
    aboutPrivacy: '100% Client-Side: Toàn bộ hình ảnh và dữ liệu camera được xử lý cục bộ trên thiết bị người dùng, không gửi lên server.',
    aboutClose: 'Đóng',
  },
  en: {
    subtitle: '인생네컷 — AI Hand-Gesture Korean Photo Booth',
    techStackBtn: 'Architecture',
    cameraStart: 'Start Camera',
    cameraActive: 'Camera Live',
    cameraOff: 'Stop Camera',
    startSession: 'Start Session',
    capturing: 'Shooting...',
    retaking: 'Retaking...',
    tryDemo: 'Try Demo Photos',
    uploadPhotos: 'Upload Photos',
    mirror: 'Mirror',
    skeleton: '21-Pt Hand',
    faceMeshDebug: '468-Pt Face',
    aiStudioTitle: 'AI Computer Vision Studio',
    bgSectionTitle: 'AI Background (Selfie Segmentation)',
    arSectionTitle: 'AR Face Stickers (468 Face Mesh)',
    aiLoading: 'Loading AI model...',
    facesBadge: (n) => `${n} ${n === 1 ? 'face' : 'faces'}`,
    soundOn: 'Audio',
    soundOff: 'Muted',
    shotsMode4: '4 Cuts',
    shotsMode8: '8 Cuts',
    timerLabel: 'Timer',
    instant: '0s',
    emptyCameraTitle: 'Enable Camera to Enter Studio',
    emptyCameraDesc: 'No webcam handy? Click “Try Demo Photos” or “Upload Photos” to test the full compositor immediately.',
    gestureWaiting: 'Loading MediaPipe Hands...',
    gestureHoldPalm: 'Hold open palm to shoot...',
    gestureHoldPeace: 'Hold peace sign ✌️ to shoot...',
    gestureReady: 'Show ✋ open palm or ✌️ peace sign for 1s to trigger',
    gestureUnavailable: 'Manual capture mode (press Space)',
    filtersTitle: 'Real-Time Color Filters',
    yourShots: 'Captured Shots',
    shotEmpty: 'Empty',
    retake: 'Retake',
    delete: 'Delete',
    moveLeft: 'Move left',
    moveRight: 'Move right',
    frameStudio: 'Frame Studio & HD Export',
    artworkFrames: 'Artwork Frames',
    designerFrames: 'Studio Frames',
    importPng: 'Import PNG',
    captionLabel: 'Footer Caption',
    captionPlaceholder: 'Add your memory caption...',
    showDate: 'Date Stamp',
    downloadHd: 'Download HD PNG',
    copyImage: 'Copy',
    copied: 'Copied!',
    resetAll: 'Reset',
    spaceHint: 'Tip: Press Spacebar to start shooting',
    statusInitial: 'Start camera for hands-free AI gesture capture (✋ / ✌️), or click “Try Demo Photos” to preview immediately.',
    statusCameraReady: 'Camera ready! Hold an open palm ✋ or peace sign ✌️ for 1 second, or click Start Session.',
    statusCameraError: 'Unable to access camera. Please grant camera permissions (HTTPS/localhost) or upload photos.',
    statusPreparing: (i, total) => `Strike a pose — shot ${i} of ${total}...`,
    statusCaptured: (i, total) => `Captured ${i}/${total}!`,
    statusComplete: 'Session complete! Pick a frame, customize your caption, and download HD PNG.',
    statusDemoLoaded: 'Demo photo set loaded! Switch frames, try filters, or export HD PNG right away.',
    statusUploaded: (n, total) => `Added photos from device (${n}/${total}).`,
    statusFrameImported: 'Imported custom PNG frame and applied it to the preview.',
    statusDownloaded: 'High-resolution PNG strip exported and downloaded!',
    statusCopied: 'Photo strip copied to clipboard!',
    statusCopyFailed: 'Clipboard image copy is not supported in this browser. Use Download HD PNG.',
    statusReset: 'Session reset.',
    aboutTitle: 'CutLab Studio — Portfolio Case Study',
    aboutTagline: 'A browser-native Korean Life Four Cuts (인생네컷) photo booth powered by real-time WebRTC, MediaPipe Hands, and HTML5 Canvas.',
    aboutPrivacy: '100% Client-Side: All camera frames, hand landmarks, and HD photo compositing run locally in your browser—zero uploads.',
    aboutClose: 'Close',
  },
};
