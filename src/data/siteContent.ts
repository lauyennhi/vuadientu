import type { CategoryId, Localized } from '../types/blog'

export interface CategoryMeta {
  id: CategoryId
  label: Localized<string>
  mono: Localized<string>
  description: Localized<string>
}

export const categoriesMeta: CategoryMeta[] = [
  {
    id: 'all',
    label: { vi: 'Tất cả', en: 'All' },
    mono: { vi: 'TẤT CẢ', en: 'ALL' },
    description: {
      vi: 'Toàn bộ bài viết theo thời gian.',
      en: 'All posts in chronological order.',
    },
  },
  {
    id: 'psychology',
    label: { vi: 'Viết để lắng', en: 'Write to Listen' },
    mono: { vi: 'VIẾT ĐỂ LẮNG', en: 'WRITE TO LISTEN' },
    description: {
      vi: 'Những khoảng tĩnh lặng, chiêm nghiệm và điều rút ra sau những ngày chậm lại.',
      en: 'Quiet pauses, reflections, and what settles after slowing down.',
    },
  },
  {
    id: 'essays',
    label: { vi: 'Viết cho vui', en: 'Write for Fun' },
    mono: { vi: 'VIẾT CHO VUI', en: 'WRITE FOR FUN' },
    description: {
      vi: 'Chuyện đời thường, góc nhìn tếu táo, châm biếm nhẹ và tự trào.',
      en: 'Everyday stories, playful takes, gentle satire, and self-humor.',
    },
  },
  {
    id: 'philosophy',
    label: { vi: 'Viết để hiểu', en: 'Write to Understand' },
    mono: { vi: 'VIẾT ĐỂ HIỂU', en: 'WRITE TO UNDERSTAND' },
    description: {
      vi: 'Tri thức, sách đọc, tâm lý, triết học và những kiến thức mình gom góp được.',
      en: 'Ideas, books, psychology, philosophy, and notes gathered along the way.',
    },
  },
  {
    id: 'fiction',
    label: { vi: 'Viết để kể', en: 'Write to Tell' },
    mono: { vi: 'VIẾT ĐỂ KỂ', en: 'WRITE TO TELL' },
    description: {
      vi: 'Những truyện ngắn, mảnh ghép hư cấu và các nhân vật mình tạo ra.',
      en: 'Short stories, fragments of fiction, and invented characters.',
    },
  },
]

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  return categoriesMeta.find((c) => c.id === id) ?? categoriesMeta[0]
}

export const siteContent = {
  meta: {
    tagline: {
      vi: 'Viết để tỉnh thức',
      en: 'Write to Awake',
    },
  },
  nav: {
    home: { vi: 'Trang chủ', en: 'Home' },
    about: { vi: 'Về tôi', en: 'About' },
    blog: { vi: 'Bài viết', en: 'Blog' },
    contact: { vi: 'Liên hệ', en: 'Contact' },
  },
  header: {
    searchLabel: { vi: 'Tìm kiếm', en: 'Search' },
    menuOpen: { vi: 'Mở menu', en: 'Open menu' },
    menuClose: { vi: 'Đóng menu', en: 'Close menu' },
  },
  home: {
    journalLabel: {
      vi: 'TRIẾT · TÂM · ĐỜI · TRUYỆN',
      en: 'PHILOSOPHY · MIND · LIFE · STORIES',
    },
    manifesto: {
      vi: 'Viết để tỉnh thức.\nĐọc để hiểu mình.',
      en: 'Write to awake.\nRead to know yourself.',
    },
    heroQuote: {
      vi: '“Viết là cách tốt nhất để giữ sự tỉnh thức giữa một thế giới chỉ muốn bạn ngủ say.”',
      en: '“Writing is the best way to stay awake in a world that wants you asleep.”',
    },
    subtitle: {
      vi: 'Góc ghi chép cá nhân về những gì mình đọc, nghĩ và trải qua.',
      en: 'Personal notes on what I read, think, and live through.',
    },
    heroCta: {
      vi: 'Đọc bài viết',
      en: 'Read posts',
    },
    heroSecondaryCta: {
      vi: 'Về trang này',
      en: 'About',
    },
    scrollCue: {
      vi: 'Xem bài nổi bật',
      en: 'Featured post',
    },
    featuredLabel: {
      vi: 'BÀI NỔI BẬT',
      en: 'FEATURED',
    },
    featuredReadCta: {
      vi: 'Đọc tiếp',
      en: 'Read more',
    },
    selectedTitle: {
      vi: 'Bài viết gần đây',
      en: 'Recent posts',
    },
    selectedIndexLabel: {
      vi: 'MỤC LỤC',
      en: 'INDEX',
    },
    viewAllCta: {
      vi: 'Xem tất cả',
      en: 'View all',
    },
    emptyArchiveTitle: {
      vi: 'Chưa có bài viết nào.',
      en: 'No posts yet.',
    },
    emptyArchiveSubtitle: {
      vi: 'Mình đang bắt đầu viết những bài đầu tiên.',
      en: 'The first posts are on the way.',
    },
    emptyArchiveAuthorCta: {
      vi: 'Viết bài đầu tiên',
      en: 'Write first post',
    },
    closingCallout: {
      label: {
        vi: 'GHI CHÚ',
        en: 'NOTE',
      },
      text: {
        vi: 'Thích đoạn nào hay có điều muốn trao đổi, cứ nhắn mình qua mục Liên hệ.',
        en: 'If something resonates or you’d like to talk, leave a note on the Contact page.',
      },
      aboutCta: {
        vi: 'Về tôi',
        en: 'About',
      },
      contactCta: {
        vi: 'Liên hệ',
        en: 'Contact',
      },
    },
  },
  blog: {
    kicker: {
      vi: 'LƯU TRỮ',
      en: 'ARCHIVE',
    },
    title: {
      vi: 'Bài viết',
      en: 'Writings',
    },
    subtitle: {
      vi: 'Những trang viết chậm.',
      en: 'Slow writings.',
    },
    categoriesHeading: {
      vi: 'CHUYÊN MỤC',
      en: 'CATEGORIES',
    },
    searchPlaceholder: {
      vi: 'Tìm bài viết...',
      en: 'Search posts...',
    },
    clearSearch: {
      vi: 'Xóa',
      en: 'Clear',
    },
    readingCadenceLabel: {
      vi: 'LỊCH VIẾT',
      en: 'CADENCE',
    },
    readingCadenceBody: {
      vi: 'Đăng bài mới khi có điều thực sự đáng viết.',
      en: 'New posts go up whenever something is worth saying.',
    },
    showingCount: (count: number, total: number): Localized<string> => ({
      vi: total === 0 ? '0 bài viết' : `${count} / ${total} bài viết`,
      en: total === 0 ? '0 posts' : `${count} of ${total} posts`,
    }),
    emptyArchiveTitle: {
      vi: 'Chưa có bài viết nào.',
      en: 'No posts yet.',
    },
    emptyArchiveSubtitle: {
      vi: 'Những bài viết đầu tiên sẽ sớm xuất hiện ở đây.',
      en: 'The first posts will appear here soon.',
    },
    emptyTitle: {
      vi: 'Không tìm thấy bài viết phù hợp.',
      en: 'No matching posts.',
    },
    emptySubtitle: {
      vi: 'Thử đổi từ khóa hoặc chọn lại mục Tất cả.',
      en: 'Try another keyword or switch back to All.',
    },
    resetFilters: {
      vi: 'Xem tất cả',
      en: 'Reset filters',
    },
  },
  article: {
    backToBlog: {
      vi: 'Quay lại',
      en: 'Back',
    },
    minRead: (minutes: number): Localized<string> => ({
      vi: `${minutes} phút đọc`,
      en: `${minutes} min read`,
    }),
    tocTitle: {
      vi: 'MỤC LỤC',
      en: 'CONTENTS',
    },
    progressLabel: {
      vi: 'ĐÃ ĐỌC',
      en: 'READ',
    },
    copyLink: {
      vi: 'Chép link',
      en: 'Copy link',
    },
    copiedLink: {
      vi: 'Đã chép',
      en: 'Copied',
    },
    tagsLabel: {
      vi: 'THẺ',
      en: 'TAGS',
    },
    prevArticle: {
      vi: 'BÀI TRƯỚC',
      en: 'PREVIOUS',
    },
    nextArticle: {
      vi: 'BÀI SAU',
      en: 'NEXT',
    },
    endNote: {
      vi: 'Cảm ơn bạn đã đọc hết bài.',
      en: 'Thanks for reading.',
    },
  },
  about: {
    kicker: {
      vi: 'VỀ TÔI',
      en: 'ABOUT',
    },
    title: {
      vi: 'Write to Awake',
      en: 'Write to Awake',
    },
    subtitle: {
      vi: 'Viết ra để nhìn mọi thứ rõ hơn.',
      en: 'Writing to see things clearly.',
    },
    manifestoTitle: {
      vi: 'Đôi dòng giới thiệu',
      en: 'A short intro',
    },
    manifestoParagraphs: [
      {
        vi: 'Mình lập trang này để có chỗ lưu lại những gì mình nghĩ. Nhiều chuyện để trong đầu thì cứ rối rắm, nhưng ngồi viết ra từng dòng lại thấy rõ ràng hơn hẳn.',
        en: 'I started this site as a place to keep what I think about. Things stay tangled inside the head, but writing them down line by line makes them clearer.',
      },
      {
        vi: 'Ở đây không có bài học lớn hay lời khuyên sáo rỗng. Chỉ có vài bài tản văn, ít ghi chép về triết học, tâm lý và thỉnh thoảng là một truyện ngắn.',
        en: 'There are no big lessons or generic advice here — just a few essays, notes on philosophy and psychology, and the occasional short story.',
      },
      {
        vi: 'Nếu bạn tình cờ ghé qua và tìm thấy chút đồng cảm, vậy là đủ vui rồi.',
        en: 'If you happen to stop by and find a line that resonates, that is more than enough.',
      },
    ],
    ethosCallout: {
      label: {
        vi: 'NGUYÊN TẮC VIẾT',
        en: 'WRITING RULE',
      },
      text: {
        vi: 'Viết thật, viết gọn, không cố tỏ ra sâu sắc.',
        en: 'Write honestly, keep it brief, never try to sound profound.',
      },
    },
    themesTitle: {
      vi: 'Bốn chuyên mục chính',
      en: 'Four sections',
    },
    themesSubtitle: {
      vi: 'Chọn một mục để xem các bài liên quan.',
      en: 'Pick a section to browse related posts.',
    },
    thinkingTitle: {
      vi: 'Ghi chép gần đây',
      en: 'Recent notes',
    },
    thinkingSubtitle: {
      vi: 'Bấm vào từng dòng để mở.',
      en: 'Click any line to expand.',
    },
    thinkingToggles: [
      {
        id: 't1',
        title: {
          vi: '01 · Đọc chậm lại',
          en: '01 · Read slower',
        },
        body: {
          vi: 'Đọc ít bài nhưng đọc kỹ, thay vì lướt cả trăm tiêu đề rồi quên sạch.',
          en: 'Read fewer pieces, more carefully, instead of skimming a hundred headlines and forgetting them all.',
        },
      },
      {
        id: 't2',
        title: {
          vi: '02 · Bận rộn đôi khi chỉ là thói quen',
          en: '02 · Busyness is often just a habit',
        },
        body: {
          vi: 'Thử không cầm điện thoại 30 phút mới thấy mình hay trốn khoảng trống bằng cách tự bày việc.',
          en: 'Put the phone down for thirty minutes and you notice how often we invent tasks just to avoid quiet.',
        },
      },
      {
        id: 't3',
        title: {
          vi: '03 · Đọc lại sách cũ',
          en: '03 · Re-reading old books',
        },
        body: {
          vi: 'Cuốn sách năm 20 tuổi thấy bình thường, vài năm sau đọc lại tự dưng thấy thấm. Sách không đổi, chỉ có mình khác đi.',
          en: 'A book that felt ordinary at twenty can hit hard years later. The pages did not change; we did.',
        },
      },
      {
        id: 't4',
        title: {
          vi: '04 · Viết truyện ngắn',
          en: '04 · Writing short fiction',
        },
        body: {
          vi: 'Có những chuyện nói thẳng thì gượng, mượn một nhân vật lại kể được thật hơn.',
          en: 'Some truths feel stiff when stated directly, but come out far more honestly through a character.',
        },
      },
    ],
    timelineTitle: {
      vi: 'Vài dấu mốc',
      en: 'Timeline',
    },
    timeline: [
      {
        year: '2026',
        title: {
          vi: 'Mở Write to Awake',
          en: 'Launched Write to Awake',
        },
        note: {
          vi: 'Dựng trang blog cá nhân để lưu bài nghiêm túc hơn.',
          en: 'Built this personal blog to archive writings properly.',
        },
      },
      {
        year: '2025',
        title: {
          vi: 'Tập viết buổi sáng',
          en: 'Morning writing habit',
        },
        note: {
          vi: 'Giữ thói quen viết vài trăm chữ mỗi sáng trước khi làm việc.',
          en: 'Kept a habit of writing a few hundred words before work.',
        },
      },
      {
        year: '2024',
        title: {
          vi: 'Bớt đăng lên mạng xã hội',
          en: 'Stepped back from social feeds',
        },
        note: {
          vi: 'Ngừng viết status ngắn, chuyển sang ghi chép dài và kín tiếng hơn.',
          en: 'Stopped posting short updates and shifted to longer private notes.',
        },
      },
      {
        year: '2022',
        title: {
          vi: 'Cuốn sổ đầu tiên',
          en: 'First notebook',
        },
        note: {
          vi: 'Bắt đầu viết tay mỗi khi thấy rối.',
          en: 'Started writing by hand whenever thoughts felt messy.',
        },
      },
    ],
  },
  contact: {
    kicker: {
      vi: 'LIÊN HỆ',
      en: 'CONTACT',
    },
    title: {
      vi: 'Nhắn cho mình',
      en: 'Say hello',
    },
    letterGreeting: {
      vi: 'Chào bạn,',
      en: 'Hi there,',
    },
    letterParagraphs: [
      {
        vi: 'Nếu có điều muốn trao đổi về một bài viết, gợi ý sách hay đơn giản là gửi lời chào, cứ nhắn ở khung bên dưới nhé.',
        en: 'If you want to talk about a post, suggest a book, or simply say hello, leave a message below.',
      },
    ],
    form: {
      nameLabel: { vi: 'TÊN', en: 'NAME' },
      namePlaceholder: { vi: 'Minh An', en: 'Clara' },
      emailLabel: { vi: 'EMAIL', en: 'EMAIL' },
      emailPlaceholder: { vi: 'ban@example.com', en: 'you@example.com' },
      topicLabel: { vi: 'CHỦ ĐỀ', en: 'TOPIC' },
      topics: [
        { vi: 'Trao đổi về bài viết', en: 'About a post' },
        { vi: 'Gợi ý sách', en: 'Book suggestion' },
        { vi: 'Chào hỏi', en: 'Just saying hi' },
      ],
      messageLabel: { vi: 'TIN NHẮN', en: 'MESSAGE' },
      messagePlaceholder: {
        vi: 'Viết vài dòng ở đây...',
        en: 'Write a few lines here...',
      },
      submitButton: {
        vi: 'Gửi',
        en: 'Send',
      },
      errors: {
        nameRequired: {
          vi: 'Nhập tên của bạn.',
          en: 'Please enter your name.',
        },
        emailInvalid: {
          vi: 'Email chưa đúng định dạng.',
          en: 'Please enter a valid email.',
        },
        messageShort: {
          vi: 'Viết thêm vài chữ nữa nhé.',
          en: 'Please write a little more.',
        },
      },
      sent: {
        kicker: { vi: 'ĐÃ GỬI', en: 'SENT' },
        title: {
          vi: 'Đã nhận tin nhắn.',
          en: 'Message received.',
        },
        body: (name: string): Localized<string> => ({
          vi: `Cảm ơn ${name} đã nhắn. Mình sẽ đọc và trả lời sớm.`,
          en: `Thanks for writing, ${name}. I will read and reply soon.`,
        }),
        resetButton: {
          vi: 'Gửi tin nhắn khác',
          en: 'Send another',
        },
      },
    },
    sidebar: {
      directLabel: { vi: 'EMAIL', en: 'EMAIL' },
      email: 'laclaire.work@gmail.com',
      copyEmail: { vi: 'Chép email', en: 'Copy email' },
      copiedEmail: { vi: 'Đã chép', en: 'Copied' },
      linksLabel: { vi: 'XEM THÊM', en: 'LINKS' },
      links: [
        {
          label: { vi: 'Bài viết', en: 'Blog' },
          sub: { vi: 'Những trang viết chậm', en: 'Slow writings' },
          action: 'blog' as const,
        },
        {
          label: { vi: 'Về tôi', en: 'About' },
          sub: { vi: 'Giới thiệu & ghi chép', en: 'Intro & notes' },
          action: 'about' as const,
        },
      ],
      cadenceCallout: {
        label: { vi: 'PHẢN HỒI', en: 'REPLIES' },
        text: {
          vi: 'Mình thường xem thư và trả lời vào cuối tuần.',
          en: 'I usually read and reply to messages over the weekend.',
        },
      },
    },
  },
  studio: {
    loginDescription: {
      vi: 'Khu vực riêng của chủ blog để soạn và đăng bài.',
      en: 'Private author desk for writing and publishing posts.',
    },
    canvasPlaceholder: {
      vi: 'Bắt đầu viết ở đây...',
      en: 'Start writing here...',
    },
  },
  commandPalette: {
    placeholder: {
      vi: 'Tìm bài viết hoặc chuyển trang...',
      en: 'Search posts or jump to page...',
    },
    articlesGroup: {
      vi: 'BÀI VIẾT',
      en: 'POSTS',
    },
    pagesGroup: {
      vi: 'TRANG',
      en: 'PAGES',
    },
    actionsGroup: {
      vi: 'KHÁC',
      en: 'ACTIONS',
    },
    toggleLangAction: {
      vi: 'Đổi sang tiếng Anh (EN)',
      en: 'Switch to Vietnamese (VI)',
    },
    noResults: {
      vi: 'Không có kết quả phù hợp.',
      en: 'No results found.',
    },
    hintNavigate: { vi: 'chọn', en: 'navigate' },
    hintOpen: { vi: 'mở', en: 'open' },
    hintClose: { vi: 'đóng', en: 'close' },
  },
  footer: {
    epigraph: {
      vi: 'Viết để giữ sự tỉnh thức khi cả thế giới muốn bạn ngủ yên.',
      en: 'Write to stay awake when the whole world wants you asleep.',
    },
    colophon: {
      vi: 'Write to Awake',
      en: 'Write to Awake',
    },
  },
} as const
