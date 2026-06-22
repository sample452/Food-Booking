import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';

// Authentic Tamil Nadu seed food catalog
const INITIAL_FOODS = [
  {
    id: 'seed-1',
    name: 'Masala Dosa',
    price: 80,
    description: 'Thin crispy rice & lentil crepe filled with spiced potato mash, served with fresh coconut chutney and piping hot sambar.',
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
    tags: ['Veg', 'Crispy']
  },
  {
    id: 'seed-2',
    name: 'Idli Sambar (3 Pcs)',
    price: 60,
    description: 'Soft steamed fermented rice and black lentil cakes served with traditional spiced lentil chow-chow stew (sambar) and red tomato chutney.',
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
    tags: ['Veg', 'Soft']
  },
  {
    id: 'seed-3',
    name: 'Ven Pongal',
    price: 75,
    description: 'Traditional comforting dish made of rice and yellow moong lentils, tempered with black pepper, cumin, ginger, pure ghee, and roasted cashew nuts.',
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=600&auto=format&fit=crop&q=80',
    tags: ['Veg', 'Ghee']
  },
  {
    id: 'seed-4',
    name: 'Ambur Mutton Biryani',
    price: 260,
    description: 'Aromatic biryani prepared with unique short-grained Seeraga Samba rice, tender mutton pieces, mint, and fresh curd. Served with onion raita.',
    category: 'Lunch',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
    tags: ['Non-Veg', 'Spicy']
  },
  {
    id: 'seed-5',
    name: 'Chettinad Chicken Curry',
    price: 220,
    description: 'Spicy chicken curry prepared with roasted, fresh-ground Chettinad spices (kalpasi, star anise, fennel) and grated coconut. Best with Parotta or Rice.',
    category: 'Dinner',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80',
    tags: ['Non-Veg', 'Spicy']
  },
  {
    id: 'seed-6',
    name: 'Tamil Nadu Thali Meals',
    price: 150,
    description: 'Complete South Indian platter containing Steamed Rice, Sambar, Rasam, Vatha Kuzhambu, Poriyal (stir-fry), Kootu, Appalam, Pickle, Curd, and Payasam.',
    category: 'Lunch',
    image: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=600&auto=format&fit=crop&q=80',
    tags: ['Veg', 'Platter']
  },
  {
    id: 'seed-7',
    name: 'Malabar Parotta with Salna',
    price: 90,
    description: 'Two multi-layered, flaky flatbreads made from refined flour, served with spicy, aromatic empty salna (gravy) loaded with spices.',
    category: 'Dinner',
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&auto=format&fit=crop&q=80',
    tags: ['Veg', 'Flaky']
  },
  {
    id: 'seed-8',
    name: 'Kumbakonam Filter Coffee',
    price: 40,
    description: 'Strong, chicory-blended coffee decoction mixed with hot frothed milk, served in the traditional brass dabarah and tumbler.',
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
    tags: ['Veg', 'Hot']
  },
  {
    id: 'seed-9',
    name: 'Elaneer Payasam',
    price: 110,
    description: 'Chilled dessert cooked with tender coconut water, tender coconut pulp chunks, boiled condensed milk, cardamom, and coconut cream.',
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
    tags: ['Veg', 'Sweet']
  }
];

// Read environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

let db = null;
let isFirebaseConnected = false;

// Check if variables are valid and NOT placeholder strings
const isValidConfig = firebaseConfig.apiKey && 
                      firebaseConfig.apiKey !== '' && 
                      !firebaseConfig.apiKey.startsWith('YOUR_');

if (isValidConfig) {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    isFirebaseConnected = true;
    console.log('Firebase initialized successfully.');
  } catch (error) {
    console.error('Firebase initialization failed, falling back to LocalStorage:', error);
  }
} else {
  console.log('Firebase API key missing or default. Falling back to LocalStorage.');
}

// Helper to timeout pending promises (e.g. if Firebase Firestore is hanging due to invalid config, rule blocks, or offline)
const promiseTimeout = (ms, promise) => {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Database request timed out after ${ms}ms`));
    }, ms);
    
    promise.then(
      (res) => {
        clearTimeout(timer);
        resolve(res);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
};

// Database operations helper
export const dbService = {
  isFirebaseConnected,
  config: firebaseConfig,

  // Foods catalog operations
  async getFoods() {
    if (isFirebaseConnected && db) {
      try {
        const querySnapshot = await promiseTimeout(4000, getDocs(collection(db, 'foods')));
        const foodsList = [];
        querySnapshot.forEach((doc) => {
          foodsList.push({ id: doc.id, ...doc.data() });
        });
        
        // Seed if Firestore is empty
        if (foodsList.length === 0) {
          console.log('Firestore is empty. Seeding initial food items...');
          for (const item of INITIAL_FOODS) {
            const { id, ...cleanItem } = item;
            await addDoc(collection(db, 'foods'), cleanItem);
          }
          return this.getFoods(); // fetch again
        }
        return foodsList;
      } catch (err) {
        console.error('Error fetching foods from Firestore, using LocalStorage fallback:', err);
      }
    }
    
    // LocalStorage fallback logic
    let localFoods = localStorage.getItem('tamilnadu_foods');
    if (!localFoods) {
      localStorage.setItem('tamilnadu_foods', JSON.stringify(INITIAL_FOODS));
      return INITIAL_FOODS;
    }
    return JSON.parse(localFoods);
  },

  async addFood(food) {
    if (isFirebaseConnected && db) {
      try {
        const docRef = await promiseTimeout(5000, addDoc(collection(db, 'foods'), food));
        return { id: docRef.id, ...food };
      } catch (err) {
        console.error('Error adding food to Firestore, using LocalStorage fallback:', err);
      }
    }

    // LocalStorage fallback logic
    const localFoods = await this.getFoods();
    const newFood = { id: 'food-' + Date.now(), ...food };
    localFoods.push(newFood);
    localStorage.setItem('tamilnadu_foods', JSON.stringify(localFoods));
    return newFood;
  },

  async deleteFood(id) {
    if (isFirebaseConnected && db) {
      try {
        await promiseTimeout(5000, deleteDoc(doc(db, 'foods', id)));
        return true;
      } catch (err) {
        console.error('Error deleting food from Firestore, using LocalStorage fallback:', err);
      }
    }

    // LocalStorage fallback logic
    const localFoods = await this.getFoods();
    const filteredFoods = localFoods.filter(item => item.id !== id);
    localStorage.setItem('tamilnadu_foods', JSON.stringify(filteredFoods));
    return true;
  },

  // Booking operations
  async getBookings() {
    if (isFirebaseConnected && db) {
      try {
        const querySnapshot = await promiseTimeout(4000, getDocs(collection(db, 'bookings')));
        const bookingsList = [];
        querySnapshot.forEach((doc) => {
          bookingsList.push({ id: doc.id, ...doc.data() });
        });
        // Sort bookings by date descending
        return bookingsList.sort((a, b) => new Date(b.date) - new Date(a.date));
      } catch (err) {
        console.error('Error fetching bookings from Firestore, using LocalStorage fallback:', err);
      }
    }

    // LocalStorage fallback logic
    const localBookings = localStorage.getItem('tamilnadu_bookings');
    const list = localBookings ? JSON.parse(localBookings) : [];
    return list.sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  async addBooking(booking) {
    const enrichedBooking = {
      ...booking,
      date: new Date().toISOString(),
      status: 'Pending'
    };

    if (isFirebaseConnected && db) {
      try {
        const docRef = await promiseTimeout(5000, addDoc(collection(db, 'bookings'), enrichedBooking));
        return { id: docRef.id, ...enrichedBooking };
      } catch (err) {
        console.error('Error saving booking to Firestore, using LocalStorage fallback:', err);
      }
    }

    // LocalStorage fallback logic
    const localBookings = await this.getBookings();
    const newBooking = { id: 'booking-' + Date.now(), ...enrichedBooking };
    localBookings.push(newBooking);
    localStorage.setItem('tamilnadu_bookings', JSON.stringify(localBookings));
    return newBooking;
  },

  async updateBookingStatus(id, status) {
    if (isFirebaseConnected && db) {
      try {
        await promiseTimeout(5000, updateDoc(doc(db, 'bookings', id), { status }));
        return true;
      } catch (err) {
        console.error('Error updating booking status in Firestore, using LocalStorage fallback:', err);
      }
    }

    // LocalStorage fallback logic
    const localBookings = await this.getBookings();
    const updatedBookings = localBookings.map(b => 
      b.id === id ? { ...b, status } : b
    );
    localStorage.setItem('tamilnadu_bookings', JSON.stringify(updatedBookings));
    return true;
  }
};
