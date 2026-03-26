/* ==================== MOCK DATA ==================== */

// Users database (simulated)
const USERS_DB = [
  { id:'u1', name:'John Doe', email:'user@test.com', password:'123456', role:'user' },
  { id:'u2', name:'Priya Sharma', email:'owner@test.com', password:'123456', role:'owner' },
  { id:'u3', name:'Admin Kumar', email:'admin@test.com', password:'123456', role:'admin' },
];

// Listings database
const LISTINGS_DB = [
  // Hospitals
  { id:'l1', name:'City General Hospital', category:'hospital', type:'Multispecialty', address:'45 MG Road, Downtown', area:'Downtown', phone:'+91 98765 43210', rating:4.5, status:'approved', hours:'24x7', image:'', createdBy:'u2', desc:'Leading multispecialty hospital with 200+ beds and expert doctors.' },
  { id:'l2', name:'Sunrise Clinic', category:'hospital', type:'General', address:'12 Park Avenue, Midtown', area:'Midtown', phone:'+91 87654 32109', rating:4.2, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'Family-friendly clinic with experienced general physicians.' },
  { id:'l3', name:'LifeCare Hospital', category:'hospital', type:'Cardiac', address:'78 Lake Road, Eastside', area:'Eastside', phone:'+91 76543 21098', rating:4.8, status:'approved', hours:'24x7', image:'', createdBy:'u2', desc:'Specialized cardiac care center with state-of-the-art facilities.' },
  { id:'l4', name:'Green Valley Medical', category:'hospital', type:'Ayurvedic', address:'23 Green St, Suburbs', area:'Suburbs', phone:'+91 65432 10987', rating:3.9, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'Traditional ayurvedic treatments combined with modern medicine.' },
  { id:'l5', name:'Westside Urgent Care', category:'hospital', type:'Urgent Care', address:'90 West Blvd, Westside', area:'Westside', phone:'+91 54321 09876', rating:4.1, status:'approved', hours:'24x7', image:'', createdBy:'u2', desc:'Walk-in urgent care for non-emergency medical needs.' },
  { id:'l6', name:'New Hope Clinic', category:'hospital', type:'Pediatric', address:'15 Hill Road, Downtown', area:'Downtown', phone:'+91 43210 98765', rating:4.6, status:'pending', hours:'regular', image:'', createdBy:'u2', desc:'Dedicated pediatric care for children of all ages.' },

  // Beauticians
  { id:'l7', name:'Glamour Studio', category:'beautician', type:'Full Service', address:'67 Fashion St, Downtown', area:'Downtown', phone:'+91 98123 45678', rating:4.7, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'Premium salon offering hair, skin, and nail services.' },
  { id:'l8', name:'Style & Shine Salon', category:'beautician', type:'Hair Salon', address:'34 Market Rd, Midtown', area:'Midtown', phone:'+91 87012 34567', rating:4.3, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'Trendy hair salon specializing in coloring and styling.' },
  { id:'l9', name:'Radiance Spa', category:'beautician', type:'Spa', address:'89 Wellness Lane, Suburbs', area:'Suburbs', phone:'+91 76901 23456', rating:4.9, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'Luxury spa experience with aromatherapy and massages.' },
  { id:'l10', name:'Quick Cuts', category:'beautician', type:'Barber', address:'22 Main St, Eastside', area:'Eastside', phone:'+91 65890 12345', rating:4.0, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'Professional barber shop for men and boys.' },
  { id:'l11', name:'Beauty Bliss', category:'beautician', type:'Bridal', address:'56 Ring Rd, Westside', area:'Westside', phone:'+91 54789 01234', rating:4.4, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'Bridal makeup specialists with 10+ years experience.' },

  // Schools
  { id:'l12', name:'Sunrise Public School', category:'school', type:'CBSE', address:'100 Education Ave, Downtown', area:'Downtown', phone:'+91 91234 56789', rating:4.6, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'CBSE affiliated school with excellent academic track record.' },
  { id:'l13', name:'Little Stars Montessori', category:'school', type:'Montessori', address:'44 Garden Rd, Suburbs', area:'Suburbs', phone:'+91 82345 67890', rating:4.8, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'Child-centered montessori education for ages 2-6.' },
  { id:'l14', name:'Global International School', category:'school', type:'ICSE', address:'77 International Blvd, Midtown', area:'Midtown', phone:'+91 73456 78901', rating:4.4, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'International curriculum with focus on holistic development.' },
  { id:'l15', name:'TechSkills Academy', category:'school', type:'Coaching', address:'33 IT Park, Eastside', area:'Eastside', phone:'+91 64567 89012', rating:4.1, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'Competitive exam coaching for IIT-JEE and NEET.' },
  { id:'l16', name:'Creative Arts School', category:'school', type:'Arts', address:'88 Culture St, Westside', area:'Westside', phone:'+91 55678 90123', rating:4.3, status:'approved', hours:'regular', image:'', createdBy:'u2', desc:'Nurturing creativity through music, dance, and visual arts.' },
];

// Reviews database
const REVIEWS_DB = [
  { id:'r1', userId:'u1', listingId:'l1', rating:5, comment:'Excellent emergency care. Staff was very responsive.', date:'2026-03-10' },
  { id:'r2', userId:'u3', listingId:'l1', rating:4, comment:'Good hospital but waiting times can be long.', date:'2026-03-15' },
  { id:'r3', userId:'u1', listingId:'l3', rating:5, comment:'Best cardiac hospital in the city. Saved my father\'s life.', date:'2026-03-12' },
  { id:'r4', userId:'u1', listingId:'l7', rating:5, comment:'Amazing hair styling! Will definitely come back.', date:'2026-03-08' },
  { id:'r5', userId:'u3', listingId:'l7', rating:4, comment:'Great service but a bit pricey.', date:'2026-03-20' },
  { id:'r6', userId:'u1', listingId:'l9', rating:5, comment:'Most relaxing spa experience ever!', date:'2026-03-11' },
  { id:'r7', userId:'u1', listingId:'l12', rating:5, comment:'My kids love this school. Great teachers!', date:'2026-03-05' },
  { id:'r8', userId:'u3', listingId:'l12', rating:4, comment:'Good academics but needs better sports facilities.', date:'2026-03-18' },
  { id:'r9', userId:'u1', listingId:'l13', rating:5, comment:'Perfect for young children. Very caring environment.', date:'2026-03-14' },
];

// Bookmarks (stored per user)
let BOOKMARKS = {};  // { userId: [listingId, ...] }
