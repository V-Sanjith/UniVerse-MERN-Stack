const bcrypt = require('bcryptjs');

const seedDatabaseData = async () => {
  const passwordHash = await bcrypt.hash('UniVerse#Pass2026!', 10);
  const adminPasswordHash = await bcrypt.hash('UniVerse#Pass2026!', 10);

  const departments = ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Business & Finance', 'Biotechnology', 'Data Science', 'Design & Media'];
  const years = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate'];
  const skillsList = ['React', 'Node.js', 'Python', 'UI/UX Design', 'Machine Learning', 'Data Structures', 'Financial Modeling', 'Figma', 'TypeScript', 'SQL', 'Digital Marketing', 'Public Speaking'];
  const interestsList = ['Hackathons', 'Robotics', 'Startups', 'Photography', 'Chess', 'Basketball', 'Web3', 'Open Source', 'Music', 'Hiking', 'Gaming', 'AI Research'];

  // Verified High-Res Student & Admin Avatars
  const avatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&auto=format&fit=crop&q=80',
  ];

  // 1. Admins (5 Accounts)
  const adminUsers = [
    {
      fullName: 'Dr. Sarah Jenkins',
      email: 'admin@campushub.edu',
      password: adminPasswordHash,
      role: 'admin',
      university: 'Stanford University',
      department: 'Computer Science',
      year: 'Faculty Lead',
      avatar: avatars[11],
      bio: 'Dean of Student Affairs & Technology Innovation Director.',
      skills: ['Academic Administration', 'AI Ethics', 'Leadership'],
      interests: ['Campus Tech', 'Student Welfare'],
      isOnline: true,
    },
    {
      fullName: 'Prof. Marcus Vance',
      email: 'marcus.admin@campushub.edu',
      password: adminPasswordHash,
      role: 'admin',
      university: 'Stanford University',
      department: 'Electrical Engineering',
      year: 'Faculty Lead',
      avatar: avatars[13],
      bio: 'Head of Campus Operations and Student Activities Board.',
      skills: ['Operations', 'Event Planning'],
      interests: ['Robotics', 'IEEE'],
      isOnline: false,
    },
    {
      fullName: 'Elena Rostova',
      email: 'elena.admin@campushub.edu',
      password: adminPasswordHash,
      role: 'admin',
      university: 'Stanford University',
      department: 'Design & Media',
      year: 'Faculty Lead',
      avatar: avatars[12],
      bio: 'Lead Coordinator for Campus Media & Student Organizations.',
      skills: ['Brand Strategy', 'Community Building'],
      interests: ['Graphic Design', 'Campus Culture'],
      isOnline: true,
    },
    {
      fullName: 'David Chen',
      email: 'david.admin@campushub.edu',
      password: adminPasswordHash,
      role: 'admin',
      university: 'Stanford University',
      department: 'Business & Finance',
      year: 'Faculty Lead',
      avatar: avatars[10],
      bio: 'Student Resource Center Director & Incubator Mentor.',
      skills: ['Venture Capital', 'Startup Mentorship'],
      interests: ['Entrepreneurship', 'Fintech'],
      isOnline: false,
    },
    {
      fullName: 'Aisha Patel',
      email: 'aisha.admin@campushub.edu',
      password: adminPasswordHash,
      role: 'admin',
      university: 'Stanford University',
      department: 'Data Science',
      year: 'Faculty Lead',
      avatar: avatars[14],
      bio: 'Moderator & Student Relations Specialist at UniVerse.',
      skills: ['Data Analytics', 'Conflict Resolution'],
      interests: ['EdTech', 'Community Growth'],
      isOnline: true,
    },
  ];

  // 2. Student Accounts (50 Students)
  const studentNames = [
    'Alex Rivera', 'Sophia Lin', 'Ethan Hunt', 'Mia Takahashi', 'Liam O\'Connor',
    'Zoe Kravitz', 'Noah Miller', 'Ava Sharma', 'Lucas Scott', 'Isabella Gomez',
    'Oliver Wright', 'Charlotte Dubois', 'Benjamin Hayes', 'Amara Okafor', 'James Taylor',
    'Harper Reed', 'Alexander Kim', 'Evelyn Bennett', 'Daniel Zhang', 'Abigail Watson',
    'Matthew Foster', 'Emily White', 'Jackson Brooks', 'Ella Cruz', 'Sebastian King',
    'Grace Morgan', 'Henry Ross', 'Chloe Nguyen', 'Samuel Cooper', 'Victoria Rivera',
    'David Park', 'Hannah Stewart', 'Joseph Diaz', 'Nora Barnes', 'Carter Coleman',
    'Lily Jenkins', 'Wyatt Perry', 'Addison Powell', 'Jayden Long', 'Aubrey Patterson',
    'Gabriel Hughes', 'Stella Flores', 'Julian Washington', 'Maya Butler', 'Luke Simmons',
    'Leah Foster', 'Anthony Gonzales', 'Hazel Bryant', 'Dylan Alexander', 'Aurora Russell'
  ];

  const studentUsers = studentNames.map((name, i) => {
    const isPrimaryDemo = i === 0;
    return {
      fullName: name,
      email: isPrimaryDemo ? 'student@campushub.edu' : `${name.toLowerCase().replace(/[^a-z]/g, '.')}@campushub.edu`,
      password: passwordHash,
      role: 'student',
      university: 'Stanford University',
      department: departments[i % departments.length],
      year: years[i % years.length],
      avatar: avatars[i % avatars.length],
      bio: `Hi, I am ${name}! CS & Tech enthusiast. Always building cool side projects and organizing campus hackathons.`,
      skills: [skillsList[i % skillsList.length], skillsList[(i + 3) % skillsList.length], skillsList[(i + 6) % skillsList.length]],
      interests: [interestsList[i % interestsList.length], interestsList[(i + 4) % interestsList.length]],
      phone: `+1 (555) 019-${1000 + i}`,
      isOnline: i % 3 === 0,
    };
  });

  const allUsers = [...adminUsers, ...studentUsers];

  // 3. Marketplace Listings (20 Items with Accurate Verified Photos)
  const marketplaceTitles = [
    { title: 'TI-84 Plus CE Graphing Calculator (Mint Condition)', price: 85, category: 'Calculators', condition: 'Like New', img: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=800&auto=format&fit=crop&q=80' },
    { title: 'Introduction to Algorithms 4th Edition (CLRS)', price: 65, category: 'Books', condition: 'Good', img: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&auto=format&fit=crop&q=80' },
    { title: 'MacBook Air M2 16GB RAM 512GB SSD', price: 890, category: 'Electronics', condition: 'Like New', img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80' },
    { title: 'Ergonomic Desk Chair with Lumbar Support', price: 70, category: 'Furniture', condition: 'Good', img: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80' },
    { title: 'Sony WH-1000XM4 Noise Canceling Headphones', price: 180, category: 'Electronics', condition: 'Brand New', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80' },
    { title: 'Computer System Architecture - Patterson & Hennessy', price: 45, category: 'Books', condition: 'Like New', img: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&auto=format&fit=crop&q=80' },
    { title: 'Casio FX-991EX Scientific Calculator', price: 25, category: 'Calculators', condition: 'Brand New', img: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=800&auto=format&fit=crop&q=80' },
    { title: 'Dorm Study Desk Lamp with Wireless Charger', price: 30, category: 'Accessories', condition: 'Like New', img: 'https://images.unsplash.com/photo-1534073828943-f801091bb18c?w=800&auto=format&fit=crop&q=80' },
    { title: 'Logitech MX Master 3S Ergonomic Mouse', price: 60, category: 'Electronics', condition: 'Like New', img: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80' },
    { title: 'Compact Mini Fridge for Dorm (3.2 cu ft)', price: 95, category: 'Furniture', condition: 'Good', img: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=800&auto=format&fit=crop&q=80' },
    { title: 'Clean Architecture by Robert C. Martin', price: 35, category: 'Books', condition: 'Brand New', img: 'https://images.unsplash.com/photo-1495440153380-375a50785695?w=800&auto=format&fit=crop&q=80' },
    { title: 'Keychron K2 Mechanical Keyboard (Gateron Brown)', price: 75, category: 'Electronics', condition: 'Like New', img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80' },
    { title: 'Anker PowerCore 26800mAh Power Bank', price: 40, category: 'Accessories', condition: 'Like New', img: 'https://images.unsplash.com/photo-1609592424109-dd9892f1b177?w=800&auto=format&fit=crop&q=80' },
    { title: 'HP 10bII+ Financial Calculator', price: 30, category: 'Calculators', condition: 'Good', img: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80' },
    { title: 'Principles of Physics 11th Edition', price: 55, category: 'Books', condition: 'Good', img: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&auto=format&fit=crop&q=80' },
    { title: 'Dell UltraSharp 27-inch 4K USB-C Monitor', price: 290, category: 'Electronics', condition: 'Like New', img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80' },
    { title: 'Herschel Supply Co. Campus Backpack 30L', price: 40, category: 'Accessories', condition: 'Good', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80' },
    { title: 'Adjustable Laptop Stand for Desk Aluminum', price: 22, category: 'Accessories', condition: 'Brand New', img: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&auto=format&fit=crop&q=80' },
    { title: 'Organic Chemistry 9th Edition by Wade', price: 50, category: 'Fair', condition: 'Fair', img: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&auto=format&fit=crop&q=80' },
    { title: 'Dorm Bedside Storage Caddy & Organizer', price: 15, category: 'Furniture', condition: 'Like New', img: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&auto=format&fit=crop&q=80' }
  ];

  // 4. Study Materials (25 Items)
  const studyNotesData = [
    { title: 'Data Structures & Algorithms Master Cheatsheet', subject: 'Data Structures', category: 'Notes', semester: 'Semester 3' },
    { title: 'Operating Systems System Calls & Kernel Notes', subject: 'Operating Systems', category: 'PDFs', semester: 'Semester 4' },
    { title: 'Database Systems SQL & NoSQL Complete Lab Manual', subject: 'Database Systems', category: 'Lab Manuals', semester: 'Semester 4' },
    { title: 'Linear Algebra & Matrix Decompositions Review', subject: 'Mathematics', category: 'Notes', semester: 'Semester 2' },
    { title: 'Computer Networks Protocols & OSI Layer Exam Prep', subject: 'Computer Networks', category: 'Previous Papers', semester: 'Semester 5' },
    { title: 'Full-Stack Web Development React & Express Assignment 3', subject: 'Web Technologies', category: 'Assignments', semester: 'Semester 5' },
    { title: 'Machine Learning Models & Supervised Learning Notes', subject: 'Machine Learning', category: 'Notes', semester: 'Semester 6' },
    { title: 'Software Engineering Design Patterns & UML Diagrams', subject: 'Software Engineering', category: 'PDFs', semester: 'Semester 5' },
    { title: 'Microprocessors 8086 Assembly Language Manual', subject: 'Hardware Systems', category: 'Lab Manuals', semester: 'Semester 3' },
    { title: 'Digital Signal Processing Final Exam Solved Papers', subject: 'Signal Processing', category: 'Previous Papers', semester: 'Semester 6' },
    { title: 'Compiler Design Grammars & Lexical Analysis Guide', subject: 'Compiler Science', category: 'Notes', semester: 'Semester 6' },
    { title: 'Artificial Intelligence Search Algorithms & Heuristics', subject: 'Artificial Intelligence', category: 'PDFs', semester: 'Semester 5' },
    { title: 'Cybersecurity Fundamentals & Cryptography Notes', subject: 'Cybersecurity', category: 'Notes', semester: 'Semester 7' },
    { title: 'Cloud Computing AWS & Microservices Lab Guide', subject: 'Cloud Computing', category: 'Lab Manuals', semester: 'Semester 7' },
    { title: 'Discrete Mathematics Proofs & Graph Theory Practice', subject: 'Mathematics', category: 'Assignments', semester: 'Semester 1' },
    { title: 'Computer Organization & Assembly Code Solutions', subject: 'Computer Architecture', category: 'Assignments', semester: 'Semester 2' },
    { title: 'Financial Accounting & Balance Sheet Fundamentals', subject: 'Business & Finance', category: 'Notes', semester: 'Semester 1' },
    { title: 'Biotechnology Genetics & DNA Sequencing Lecture Notes', subject: 'Biotechnology', category: 'PDFs', semester: 'Semester 3' },
    { title: 'Embedded Systems Microcontroller C Programming Notes', subject: 'Embedded Systems', category: 'Notes', semester: 'Semester 6' },
    { title: 'Mobile App Development Flutter & React Native Lab', subject: 'Mobile Dev', category: 'Lab Manuals', semester: 'Semester 6' },
    { title: 'Theory of Computation Automata & Turing Machines', subject: 'Theoretical CS', category: 'Previous Papers', semester: 'Semester 4' },
    { title: 'Distributed Systems Consensus Algorithms (Raft & Paxos)', subject: 'Distributed Systems', category: 'PDFs', semester: 'Semester 7' },
    { title: 'Human Computer Interaction UI Usability Study', subject: 'UX Design', category: 'Assignments', semester: 'Semester 3' },
    { title: 'Natural Language Processing Transformers & BERT Notes', subject: 'Machine Learning', category: 'Notes', semester: 'Semester 8' },
    { title: 'Robotics & Control Engineering Kinematics Lab Sheet', subject: 'Robotics', category: 'Lab Manuals', semester: 'Semester 7' }
  ];

  // 5. Events (15 Events)
  const eventListings = [
    { title: 'Campus Hackathon 2026: Build the Future', category: 'Tech & Hackathons', location: 'Trek Tech Auditorium', date: new Date(Date.now() + 86400000 * 5), time: '09:00 AM - 08:00 PM', img: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80', description: 'Annual 24-hour campus hackathon! $5000 in cash prizes, free food, mentor workshops, and recruiter meetups.' },
    { title: 'AI & Large Language Models Workshop', category: 'Workshops & Seminars', location: 'Science Block B, Room 204', date: new Date(Date.now() + 86400000 * 3), time: '02:00 PM - 05:00 PM', img: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80', description: 'Hands-on workshop building fine-tuned AI agents with Python, OpenAI, and vector database embeddings.' },
    { title: 'Annual Spring Music & Arts Festival', category: 'Cultural & Art', location: 'University Lawn Quad', date: new Date(Date.now() + 86400000 * 12), time: '04:00 PM - 10:00 PM', img: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80', description: 'Live student band performances, art exhibitions, food trucks, and evening light show.' },
    { title: 'Inter-Department Basketball Championship', category: 'Sports & Fitness', location: 'Campus Recreation Center', date: new Date(Date.now() + 86400000 * 8), time: '05:00 PM - 08:30 PM', img: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&auto=format&fit=crop&q=80', description: 'Cheer on your department team in the ultimate basketball showdown. Refreshments provided!' },
    { title: 'Startup Pitch Night & Founder Mixer', category: 'Social & Networking', location: 'Innovation Hub Lounge', date: new Date(Date.now() + 86400000 * 6), time: '06:00 PM - 09:00 PM', img: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&auto=format&fit=crop&q=80', description: 'Pitch your startup ideas to student founders and angel mentors. Free pizza & networking.' },
    { title: 'Clean Architecture & Code Craftsmanship', category: 'Workshops & Seminars', location: 'CS Lab 3', date: new Date(Date.now() + 86400000 * 10), time: '03:00 PM - 05:00 PM', img: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80', description: 'Learn production software patterns, refactoring techniques, and automated test strategies.' },
    { title: 'Women in Tech Career Roundtable', category: 'Social & Networking', location: 'Student Union Hall A', date: new Date(Date.now() + 86400000 * 4), time: '01:00 PM - 03:00 PM', img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80', description: 'Empowering women in STEM with alumni panel insights, resume reviews, and internship mentorship.' },
    { title: 'Robotics Battle Arena: Autonomous Bots', category: 'Tech & Hackathons', location: 'Engineering Atrium', date: new Date(Date.now() + 86400000 * 15), time: '11:00 AM - 04:00 PM', img: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80', description: 'Witness custom built autonomous robots compete in sumo and maze navigation arenas.' },
    { title: 'Campus Photography & Graphic Design Contest', category: 'Cultural & Art', location: 'Design Studio 101', date: new Date(Date.now() + 86400000 * 14), time: '10:00 AM - 02:00 PM', img: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80', description: 'Submit your best campus visuals. Winners get featured on official university platforms.' },
    { title: 'Chess Grand Prix & Blitz Tournament', category: 'Sports & Fitness', location: 'Library Courtyard', date: new Date(Date.now() + 86400000 * 7), time: '02:00 PM - 06:00 PM', img: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?w=800&auto=format&fit=crop&q=80', description: 'Open chess tournament for all skill levels. Trophies for top 3 blitz grandmasters.' },
    { title: 'Quant Finance & Algorithmic Trading Bootcamp', category: 'Workshops & Seminars', location: 'Finance Lab 4', date: new Date(Date.now() + 86400000 * 11), time: '04:00 PM - 07:00 PM', img: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&auto=format&fit=crop&q=80', description: 'Introduction to quantitative strategies, backtesting with Python, and risk management.' },
    { title: 'Campus Open Mic & Stand-up Comedy', category: 'Cultural & Art', location: 'Underground Student Club', date: new Date(Date.now() + 86400000 * 9), time: '07:30 PM - 10:00 PM', img: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80', description: 'Show off your musical talents or comedy routine! Refreshments and mocktails served.' },
    { title: 'Cybersecurity Capture the Flag (CTF)', category: 'Tech & Hackathons', location: 'Cyber Lab 12', date: new Date(Date.now() + 86400000 * 18), time: '10:00 AM - 06:00 PM', img: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80', description: 'Solve real vulnerability challenges in cryptography, reverse engineering, and web security.' },
    { title: 'Campus Outdoor Yoga & Wellness Morning', category: 'Sports & Fitness', location: 'Memorial Park Lawn', date: new Date(Date.now() + 86400000 * 2), time: '07:30 AM - 09:00 AM', img: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&auto=format&fit=crop&q=80', description: 'Start your day with mindfulness, gentle yoga flows, and complimentary smoothie bowls.' },
    { title: 'Senior Year Internship & Job Placement Fair', category: 'Social & Networking', location: 'Grand Campus Convention Center', date: new Date(Date.now() + 86400000 * 20), time: '10:00 AM - 04:00 PM', img: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80', description: 'Meet top tech companies, finance firms, and startups hiring for full-time & summer roles.' }
  ];

  return {
    allUsers,
    marketplaceTitles,
    studyNotesData,
    eventListings
  };
};

module.exports = { seedDatabaseData };
