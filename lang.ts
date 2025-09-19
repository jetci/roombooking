import { BookingStatus, Role, RoomStatus } from "./types";

// FIX: Renamed 'lang' to 'th' to be part of the new 'translations' export.
const th = {
  // General
  appName: "ระบบจองห้องประชุม อบต.เวียง",
  theme: {
    toggle: "สลับธีม",
  },
  general: {
    loading: "กำลังโหลด...",
    noImage: "ไม่มีรูปภาพ",
    actions: "การดำเนินการ",
    edit: "แก้ไข",
    delete: "ลบ",
    cancel: "ยกเลิก",
    save: "บันทึก",
    submit: "ส่งข้อมูล",
    confirm: "ยืนยัน",
    close: "ปิด",
    back: "ย้อนกลับ",
    next: "ถัดไป",
    or: "หรือ",
    welcome: "ยินดีต้อนรับ",
    select: "เลือก",
    days: "วัน",
    error: {
      default: "เกิดข้อผิดพลาด",
      fillAllFields: "กรุณากรอกข้อมูลให้ครบทุกช่อง",
      roomUnavailable: "ห้องนี้ไม่ว่างและไม่สามารถจองได้",
    },
  },
  
  notifications: {
    loginToBook: "กรุณาเข้าสู่ระบบเพื่อจองห้อง",
    bookingSubmitted: "ส่งคำขอจองสำเร็จแล้ว!",
    cannotCancelPast: "ไม่สามารถยกเลิกการจองที่เริ่มไปแล้วหรือผ่านไปแล้วได้",
    profileUpdated: "อัปเดตข้อมูลส่วนตัวสำเร็จ!",
    passwordUpdated: "อัปเดตรหัสผ่านสำเร็จ!",
    logoUpdated: "อัปเดตโลโก้สำเร็จ!",
    logoRemoved: "ลบโลโก้สำเร็จ!",
    roomSaved: "บันทึกข้อมูลห้องสำเร็จ!",
    cannotChangeOwnRole: "คุณไม่สามารถเปลี่ยนบทบาทของตัวเองได้",
    recurringBookingSuccess: "สร้างการจองแบบประจำ {count} ครั้งสำเร็จ!",
    recurringBookingPartial: "สร้างการจองสำเร็จ {successCount} จาก {totalCount} ครั้ง บางช่วงเวลาอาจไม่ว่าง",
    recurringBookingFailed: "ไม่สามารถสร้างการจองแบบประจำได้เนื่องจากทุกช่วงเวลาทับซ้อน",
    bulkApprovalSuccess: "อนุมัติ {count} รายการสำเร็จ!",
    bulkRejectionSuccess: "ปฏิเสธ {count} รายการสำเร็จ!",
    selectStartDate: "กรุณาเลือกอย่างน้อยหนึ่งวันเพื่อใช้เป็นวันเริ่มต้น",
  },

  // Header & Navigation
  nav: {
    home: "หน้าแรก",
    rooms: "ห้องทั้งหมด",
    announcements: "ประกาศ",
    dashboard: "แดชบอร์ด",
    bookRoom: "จองห้อง",
    myBookings: "การจองของฉัน",
    profile: "ข้อมูลส่วนตัว",
    login: "เข้าสู่ระบบ",
    register: "ลงทะเบียน",
    logout: "ออกจากระบบ",
    // Admin specific
    staffDashboard: "แดชบอร์ดเจ้าหน้าที่",
    adminPanel: "แผงควบคุมผู้ดูแล",
    executiveView: "มุมมองผู้บริหาร",
  },

  // Captcha
  captcha: {
    prompt: "แก้โจทย์:",
    placeholder: "คำตอบ",
    error: {
        incorrect: "คำตอบไม่ถูกต้อง กรุณาลองอีกครั้ง",
    }
  },

  // Auth Pages (Login, Register, Verify)
  auth: {
    loginTitle: "เข้าสู่ระบบบัญชีของคุณ",
    emailPlaceholder: "อีเมล",
    passwordPlaceholder: "รหัสผ่าน",
    signIn: "เข้าสู่ระบบ",
    createAccountPrompt: "สร้างบัญชีใหม่",
    demoCredentials: "ข้อมูลสาธิต",
    quickLogin: "เข้าสู่ระบบด่วน (สำหรับทดสอบ)",
    admin: "ผู้ดูแลระบบ",
    staff: "เจ้าหน้าที่",
    user: "ผู้ใช้",
    registerTitle: "สร้างบัญชีใหม่",
    firstNamePlaceholder: "ชื่อจริง",
    lastNamePlaceholder: "นามสกุล",
    organizationPlaceholder: "ชื่อหน่วยงาน",
    phonePlaceholder: "เบอร์โทรศัพท์",
    passwordMinChar: "รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)",
    confirmPasswordPlaceholder: "ยืนยันรหัสผ่าน",
    alreadyHaveAccount: "มีบัญชีอยู่แล้ว?",
    registrationSuccessTitle: "ลงทะเบียนสำเร็จ!",
    registrationSuccessMessage: "ลงทะเบียนสำเร็จ! กรุณาตรวจสอบอีเมลของคุณเพื่อยืนยันบัญชี",
    registrationSuccessNote: "ในเวอร์ชันสาธิตนี้ คุณสามารถคลิกลิงก์ด้านล่างเพื่อจำลองการยืนยันอีเมล",
    verifyYourEmail: "ยืนยันอีเมลของคุณ",
    verifyingEmail: "กำลังยืนยันอีเมลของคุณ...",
    emailAlreadyVerified: "อีเมลของคุณได้รับการยืนยันแล้ว",
    emailVerificationSuccess: "ยืนยันอีเมลสำเร็จ! ตอนนี้คุณสามารถเข้าสู่ระบบได้",
    invalidVerificationLink: "ลิงก์ยืนยันไม่ถูกต้อง",
    goToLogin: "ไปที่หน้าเข้าสู่ระบบ",
    error: {
      captchaRequired: "กรุณาแก้โจทย์คณิตศาสตร์เพื่อยืนยัน",
      verifyEmailFirst: "กรุณายืนยันอีเมลของคุณก่อนเข้าสู่ระบบ",
      invalidEmailOrPass: "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
      passwordsDoNotMatch: "รหัสผ่านไม่ตรงกัน",
      passwordLength: "รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร",
      emailExists: "มีบัญชีที่ใช้อีเมลนี้อยู่แล้ว",
    }
  },

  // Home Page
  home: {
    findRoomTitle: "ตารางการใช้ห้องประชุมและสนามกีฬา",
    aiAssistant: "ผู้ช่วย AI",
    monthlyView: "มุมมอง 30 วัน",
    dailyView: "ตารางรายวัน",
    searchPlaceholder: "ค้นหาห้อง...",
    showingAvailabilityFor: "แสดงห้องว่างสำหรับวันที่:",
    booked: "ถูกจองแล้ว",
    available: "ว่าง",
  },
  
  // AI Assistant Modal
  ai: {
    title: "ผู้ช่วย AI",
    description: "อธิบายความต้องการในการประชุมของคุณ เช่น",
    example: '"ห้องสำหรับ 6 คน พรุ่งนี้บ่าย พร้อมโปรเจคเตอร์"',
    placeholder: "ป้อนความต้องการของคุณที่นี่...",
    findRoom: "ค้นหาห้อง",
    findingRoom: "กำลังค้นหาห้อง...",
    suggestionFound: "พบข้อเสนอแนะ!",
    room: "ห้อง",
    when: "เมื่อ",
    bookThisRoom: "จองห้องนี้",
    error: {
      noPrompt: "กรุณาอธิบายความต้องการในการประชุมของคุณ",
      apiKeyMissing: "ผู้ช่วย AI ไม่พร้อมใช้งาน ไม่ได้กำหนดค่า API key",
      generic: "ขออภัย ไม่พบห้องที่เหมาะสม ผู้ช่วย AI อาจมีปัญหา กรุณาลองเปลี่ยนคำขอหรือจองด้วยตนเอง",
      backendConnection: "ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ผู้ช่วย AI ได้ กรุณาลองอีกครั้งในภายหลัง",
    },
  },

  // Booking Modal
  bookingModal: {
    bookRoom: "จองห้อง",
    onDate: "ในวันที่",
    atTime: "เวลา",
    meetingTitle: "หัวข้อการประชุม",
    duration: "ระยะเวลา",
    minutes30: "30 นาที",
    hour1: "1 ชั่วโมง",
    hour1_5: "1.5 ชั่วโมง",
    hour2: "2 ชั่วโมง",
    confirmBooking: "ยืนยันการจอง",
  },
  
  // Rooms Page
  roomsPage: {
    title: "ห้องประชุมของเรา",
    subtitle: "ค้นพบพื้นที่หลากหลายที่ออกแบบมาเพื่อตอบสนองความต้องการของคุณ ตั้งแต่การทำงานคนเดียวไปจนถึงการนำเสนอขนาดใหญ่",
    capacity: "ความจุ",
    amenities: "สิ่งอำนวยความสะดวก",
  },
  
  // User Dashboard
  userDashboard: {
    title: "แดชบอร์ด",
    welcomeBack: "ยินดีต้อนรับกลับ",
    totalBookings: "การจองทั้งหมด",
    pendingApproval: "รอการอนุมัติ",
    approvedBookings: "การจองที่อนุมัติแล้ว",
    planNextMeeting: "วางแผนการประชุมครั้งต่อไป",
    planNextMeetingDesc: "ตรวจสอบภาพรวมปฏิทินหรือเริ่มการจองใหม่",
    bookARoom: "จองห้อง",
    dateClickNote: "คลิกวันที่เพื่อดูตารางเวลาโดยละเอียดที่หน้าแรก",
    thirtyDayOutlook: "ภาพรวม 30 วัน",
    dayHasBookings: "มีการจอง",
    dayNoBookings: "ไม่มีการจอง",
  },
  
  bookRoomPage: {
    title: "จองห้อง",
    singleMode: "จองครั้งเดียว",
    recurringMode: "จองแบบประจำ",
    
    // Unified Flow
    step1_date: "ขั้นตอนที่ 1: เลือกวันที่จะจอง",
    step2_mode_room: "ขั้นตอนที่ 2: เลือกโหมดและห้องประชุม",
    step3_time: "ขั้นตอนที่ 3: เลือกเวลา",
    step3_dates: "ขั้นตอนที่ 3: เลือกวันเพิ่มเติมและตั้งค่าเวลา",
    step4_details: "ขั้นตอนที่ 4: ยืนยันรายละเอียด",
    step4_review: "ขั้นตอนที่ 4: ตรวจสอบและแก้ไข",
    step5_confirm: "ขั้นตอนที่ 5: ยืนยัน",
    
    recurringSteps: {
      setDefaultTime: "กำหนดเวลาที่จะใช้เป็นค่าเริ่มต้น",
      selectedDays: "วันที่เลือก",
      autoSelect: "เลือกทุกสัปดาห์ (4 สัปดาห์)",
      backToDateSelect: "กลับไปเลือกวัน",
    },

    selectedDate: "วันที่เลือก",
    changeDate: "เปลี่ยนวันที่",
    changeRoom: "เปลี่ยนห้อง",
    roomIsFull: "เต็ม",
    noSlots: "ไม่มีช่วงเวลาว่างสำหรับห้องนี้ในวันที่เลือก",
    submitRequest: "ส่งคำขอจอง",
    room: "ห้อง",
    date: "วันที่",
    time: "เวลา",
    startTime: "เวลาเริ่มต้น",
    endTime: "เวลาสิ้นสุด",
  },

  // My Bookings Page
  myBookings: {
    title: "การจองของฉัน",
    bookNewRoom: "จองห้องใหม่",
    table: {
      titleAndRoom: "หัวข้อ & ห้อง",
      dateTime: "วันที่ & เวลา",
      status: "สถานะ",
      actions: "การดำเนินการ",
    },
    cancelRequest: "ยกเลิกคำขอ",
    noBookings: "คุณยังไม่มีการจอง",
    alert: {
      confirmCancel: "คุณแน่ใจหรือไม่ว่าต้องการยกเลิกคำขอจองนี้?",
    }
  },
  
  // Profile Page
  profile: {
    title: "ข้อมูลส่วนตัวของฉัน",
    accountInfo: "ข้อมูลบัญชี",
    name: "ชื่อ",
    email: "อีเมล",
    organization: "หน่วยงาน",
    phone: "โทรศัพท์",
    role: "บทบาท",
    editProfile: "แก้ไขข้อมูล",
    saveChanges: "บันทึกการเปลี่ยนแปลง",
    changePassword: "เปลี่ยนรหัสผ่าน",
    oldPassword: "รหัสผ่านเก่า",
    newPassword: "รหัสผ่านใหม่",
    confirmNewPassword: "ยืนยันรหัสผ่านใหม่",
    updatePassword: "อัปเดตรหัสผ่าน",
    error: {
      oldPasswordIncorrect: "รหัสผ่านเก่าไม่ถูกต้อง",
      newPasswordLength: "รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษร",
      newPasswordsMismatch: "รหัสผ่านใหม่ไม่ตรงกัน",
    },
  },
  
  // Announcements Page
  announcementsPage: {
    title: "ประกาศ",
    manageTitle: "จัดการประกาศ",
    noAnnouncements: "ยังไม่มีประกาศ",
  },

  // FIX: Add footer translations
  footer: {
    owner: "องค์การบริหารส่วนตำบลเวียง",
    address: "เลขที่ 123 หมู่ 4 ต.เวียง อ.เชียงของ จ.เชียงราย 57140",
    contact: "โทร: 053-791-234 | อีเมล: contact@wiangsaopao.go.th",
    developer: "พัฒนาโดย JetCI",
    rights: "สงวนลิขสิทธิ์",
  },

  // FIX: Add calendar translations
  calendar: {
    daysShort: ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."],
  },

  // Admin section
  admin: {
    menu: "เมนูผู้ดูแล",
    dashboard: "แดชบอร์ด",
    manageBookings: "จัดการการจอง",
    manageUsers: "จัดการผู้ใช้",
    manageRooms: "จัดการห้อง",
    manageEquipment: "จัดการอุปกรณ์",
    manageAnnouncements: "จัดการประกาศ",
    // FIX: Add missing admin nav translations
    reports: "รายงาน",
    emailTemplates: "เทมเพลตอีเมล",
    settings: "ตั้งค่า",
    // Dashboard
    dashboardTitleStaff: "แดชบอร์ดเจ้าหน้าที่",
    dashboardTitleExecutive: "แดชบอร์ดผู้บริหาร",
    dashboardTitleAdmin: "แดชบอร์ดผู้ดูแลระบบ",
    dashboardSubtitle: "ภาพรวมและแผงควบคุมสำหรับระบบการจอง",
    totalUsers: "ผู้ใช้ทั้งหมด",
    totalRooms: "ห้องทั้งหมด",
    pendingBookings: "การจองที่รอดำเนินการ",
    totalBookings: "การจองทั้งหมด",
    bookingCalendar: "ปฏิทินการจอง",
    // Manage Bookings
    filterByStatus: "กรองตามสถานะ",
    allStatuses: "ทุกสถานะ",
    noBookingsMatch: "ไม่พบการจองที่ตรงกับตัวกรอง",
    rejectionReason: "เหตุผลที่ปฏิเสธ",
    enterRejectionReason: "กรุณาป้อนเหตุผลที่ปฏิเสธ",
    submitRejection: "ยืนยันการปฏิเสธ",
    itemsSelected: "{count} รายการที่เลือก",
    approveSelected: "อนุมัติที่เลือก",
    rejectSelected: "ปฏิเสธที่เลือก",
    totalPending: "คำขอรอดำเนินการ",
    approvedToday: "อนุมัติวันนี้",
    upcomingBookings: "การจองที่จะมาถึง",
    contactInfo: "ข้อมูลติดต่อ",
    // FIX: Add missing admin translation
    bookedEquipment: "อุปกรณ์ที่จอง",
    
    // Manage Users
    table: {
        name: "ชื่อ",
        organization: "หน่วยงาน",
        email: "อีเมล",
        role: "บทบาท",
    },
    // Manage Rooms
    addNewRoomModal: "เพิ่มห้องใหม่",
    editRoomModal: "แก้ไขห้อง",
    addNewAnnouncementModal: "เพิ่มประกาศใหม่",
    editAnnouncementModal: "แก้ไขประกาศ",
    announcementTitle: "หัวข้อประกาศ",
    announcementContent: "เนื้อหาประกาศ",
    roomName: "ชื่อห้อง",
    capacity: "ความจุ",
    amenities: "สิ่งอำนวยความสะดวก",
    images: "รูปภาพ (สูงสุด 4 รูป)",
    uploadImages: "อัปโหลดรูปภาพ",
    attachImage: "แนบรูปภาพ",
    removeImage: "ลบรูปภาพ",
    // Manage Equipment
    newItemPlaceholder: "ชื่ออุปกรณ์ใหม่",
    updateItemPlaceholder: "อัปเดตชื่ออุปกรณ์",
    addItem: "เพิ่มอุปกรณ์",
    updateItem: "อัปเดต",
    quantity: "จำนวน",
    noEquipments: "ยังไม่มีรายการอุปกรณ์",
    // Settings
    systemSettings: "ตั้งค่าระบบ",
    orgLogo: "โลโก้หน่วยงาน",
    uploadNewLogo: "อัปโหลดโลโก้ใหม่ (PNG, JPG, SVG, สูงสุด 2MB)",
    saveLogo: "บันทึกโลโก้",
    removeLogo: "ลบโลโก้",
    noLogo: "ไม่มีโลโก้",
    alert: {
        confirmBulkApprove: "คุณแน่ใจหรือไม่ว่าต้องการอนุมัติ {count} รายการที่เลือก?",
        confirmBulkReject: "คุณแน่ใจหรือไม่ว่าต้องการปฏิเสธ {count} รายการที่เลือก? เหตุผลจะถูกใช้กับทุกรายการ",
        max4Images: "คุณสามารถอัปโหลดรูปภาพได้สูงสุด 4 รูป",
        atLeast1Image: "กรุณาอัปโหลดรูปภาพสำหรับห้องอย่างน้อย 1 รูป",
        confirmDeleteRoom: "คุณแน่ใจหรือไม่ว่าต้องการลบห้องนี้และการจองที่เกี่ยวข้องทั้งหมด?",
        confirmDeleteEquipment: "คุณแน่ใจหรือไม่ว่าต้องการลบอุปกรณ์นี้?",
        confirmDeleteAnnouncement: "คุณแน่ใจหรือไม่ว่าต้องการลบประกาศนี้?",
        fileTooLarge: "ไฟล์มีขนาดใหญ่เกินไป กรุณาเลือกรูปภาพที่มีขนาดต่ำกว่า 2MB",
        invalidFileType: "ประเภทไฟล์ไม่ถูกต้อง กรุณาเลือกไฟล์รูปภาพ",
        confirmRemoveLogo: "คุณแน่ใจหรือไม่ว่าต้องการลบโลโก้?",
    }
  },

  // Statuses
  status: {
    [BookingStatus.PENDING]: "รอดำเนินการ",
    [BookingStatus.APPROVED]: "อนุมัติแล้ว",
    [BookingStatus.REJECTED]: "ปฏิเสธ",
    [BookingStatus.CANCELLED]: "ยกเลิกแล้ว",
  },
  
  roomStatus: {
    [RoomStatus.AVAILABLE]: "ว่าง",
    [RoomStatus.UNAVAILABLE]: "ไม่ว่าง",
    [RoomStatus.MAINTENANCE]: "ปิดปรับปรุง",
  }
};

// FIX: Added a basic 'en' translation object.
const en = { ...th, appName: "Wiang SAO Meeting Room Booking System" };

// FIX: Export a single 'translations' object to resolve the module export error.
export const translations = {
  th,
  en
};