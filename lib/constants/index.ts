export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'eXobe';
export const APP_DESCRIPTION = process.env.NEXT_PUBLIC_APP_DESCRIPTION || 'Africa\'s Premier Multi-Vendor Marketplace';

export const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000';

export const LATEST_PRODUCTS_LIMIT = Number(process.env.LATEST_PRODUCTS_LIMIT) || 8;

export const signInDefaultValues = {
  email: '',
  password: '',
};

export const signUpDefaultValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export const shippingAddressDefaultValues = {
  fullName: '',
  streetAddress: '',
  city: '',
  province: '',
  postalCode: '',
  country: 'South Africa',
};

export const PAYMENT_METHODS = process.env.PAYMENT_METHODS
  ? process.env.PAYMENT_METHODS.split(', ')
  : ['Stripe', 'PayPal', 'CashOnDelivery'];
export const DEFAULT_PAYMENT_METHOD = process.env.DEFAULT_PAYMENT_METHOD || 'Stripe';

export const PAGE_SIZE = Number(process.env.PAGE_SIZE) || 12;

export const USER_ROLES = process.env.USER_ROLES
  ? process.env.USER_ROLES.split(', ')
  : ['admin', 'vendor', 'customer'];

export const reviewFormDefaultValues = {
  title: '',
  comment: '',
  rating: 0,
};

export const SENDER_EMAIL = process.env.SENDER_EMAIL || 'noreply@exobe.africa';

export const CATEGORIES = [
  { name: 'Electronics', slug: 'electronics', image: '/images/categories/electronics.jpg' },
  { name: 'Fashion & Apparel', slug: 'fashion-apparel', image: '/images/categories/fashion.jpg' },
  { name: 'Home & Garden', slug: 'home-garden', image: '/images/categories/home-garden.jpg' },
  { name: 'Sports & Recreation', slug: 'sports-recreation', image: '/images/categories/sports.jpg' },
  { name: 'Beauty & Personal Care', slug: 'beauty-personal-care', image: '/images/categories/beauty.jpg' },
  { name: 'Books & Media', slug: 'books-media', image: '/images/categories/books.jpg' },
  { name: 'Health & Wellness', slug: 'health-wellness', image: '/images/categories/health.jpg' },
  { name: 'Automotive', slug: 'automotive', image: '/images/categories/automotive.jpg' },
  { name: 'Food & Beverages', slug: 'food-beverages', image: '/images/categories/food.jpg' },
  { name: 'Baby & Kids', slug: 'baby-kids', image: '/images/categories/baby.jpg' },
  { name: 'Pet Supplies', slug: 'pet-supplies', image: '/images/categories/pets.jpg' },
  { name: 'Services', slug: 'services', image: '/images/categories/services.jpg' },
];

export const ORDER_STATUS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
export const VENDOR_ORDER_STATUS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export const productDefaultValues = {
  name: '',
  slug: '',
  category: '',
  images: [],
  brand: '',
  description: '',
  price: '0',
  stock: 0,
  isFeatured: false,
  banner: null,
};

export type CountryInfo = {
  code: string;
  name: string;
  currency: string;
  currencyCode: string;
  vatRate: number;
  taxName: string;
  phonePrefix: string;
  provinces: string[];
};

export const SUPPORTED_COUNTRIES: CountryInfo[] = [
  {
    code: 'ZA',
    name: 'South Africa',
    currency: 'South African Rand',
    currencyCode: 'ZAR',
    vatRate: 15,
    taxName: 'VAT',
    phonePrefix: '+27',
    provinces: ['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape'],
  },
  {
    code: 'NG',
    name: 'Nigeria',
    currency: 'Nigerian Naira',
    currencyCode: 'NGN',
    vatRate: 7.5,
    taxName: 'VAT',
    phonePrefix: '+234',
    provinces: ['Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'],
  },
  {
    code: 'KE',
    name: 'Kenya',
    currency: 'Kenyan Shilling',
    currencyCode: 'KES',
    vatRate: 16,
    taxName: 'VAT',
    phonePrefix: '+254',
    provinces: ['Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo-Marakwet', 'Embu', 'Garissa', 'Homa Bay', 'Isiolo', 'Kajiado', 'Kakamega', 'Kericho', 'Kiambu', 'Kilifi', 'Kirinyaga', 'Kisii', 'Kisumu', 'Kitui', 'Kwale', 'Laikipia', 'Lamu', 'Machakos', 'Makueni', 'Mandera', 'Marsabit', 'Meru', 'Migori', 'Mombasa', "Murang'a", 'Nairobi', 'Nakuru', 'Nandi', 'Narok', 'Nyamira', 'Nyandarua', 'Nyeri', 'Samburu', 'Siaya', 'Taita-Taveta', 'Tana River', 'Tharaka-Nithi', 'Trans-Nzoia', 'Turkana', 'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot'],
  },
  {
    code: 'GH',
    name: 'Ghana',
    currency: 'Ghanaian Cedi',
    currencyCode: 'GHS',
    vatRate: 12.5,
    taxName: 'VAT',
    phonePrefix: '+233',
    provinces: ['Ahafo', 'Ashanti', 'Bono', 'Bono East', 'Central', 'Eastern', 'Greater Accra', 'North East', 'Northern', 'Oti', 'Savannah', 'Upper East', 'Upper West', 'Volta', 'Western', 'Western North'],
  },
  {
    code: 'EG',
    name: 'Egypt',
    currency: 'Egyptian Pound',
    currencyCode: 'EGP',
    vatRate: 14,
    taxName: 'VAT',
    phonePrefix: '+20',
    provinces: ['Alexandria', 'Aswan', 'Asyut', 'Beheira', 'Beni Suef', 'Cairo', 'Dakahlia', 'Damietta', 'Faiyum', 'Gharbia', 'Giza', 'Ismailia', 'Kafr el-Sheikh', 'Luxor', 'Matruh', 'Minya', 'Monufia', 'New Valley', 'North Sinai', 'Port Said', 'Qalyubia', 'Qena', 'Red Sea', 'Sharqia', 'Sohag', 'South Sinai', 'Suez'],
  },
  {
    code: 'MA',
    name: 'Morocco',
    currency: 'Moroccan Dirham',
    currencyCode: 'MAD',
    vatRate: 20,
    taxName: 'VAT',
    phonePrefix: '+212',
    provinces: ['Agadir-Ida-Ou-Tanane', 'Al Haouz', 'Al Hoceima', 'Aousserd', 'Assa-Zag', 'Azilal', 'Ben Slimane', 'Beni Mellal', 'Berkane', 'Boujdour', 'Boulemane', 'Casablanca', 'Chefchaouen', 'Chichaoua', 'Chtouka Ait Baha', 'Dakhla-Oued Eddahab', 'El Hajeb', 'El Jadida', 'El Kelaa des Srarhna', 'Errachidia', 'Essaouira', 'Fes', 'Figuig', 'Fquih Ben Salah', 'Guelmim', 'Guercif', 'Ifrane', 'Inezgane-Ait Melloul', 'Jerada', 'Khemisset', 'Khenifra', 'Khouribga', 'Laayoune', 'Larache', 'Marrakech', 'Meknes', 'Midelt', 'Mohammadia', 'Moulay Yacoub', 'Nador', 'Nouaceur', 'Ouarzazate', 'Oued Zem', 'Oujda-Angad', 'Rabat', 'Rehamna', 'Safi', 'Sale', 'Sefrou', 'Settat', 'Sidi Bennour', 'Sidi Ifni', 'Sidi Kacem', 'Sidi Slimane', 'Skhirate-Temara', 'Tanger-Assilah', 'Tan-Tan', 'Taounate', 'Taourirt', 'Tarfaya', 'Taroudannt', 'Tata', 'Taza', 'Tetouan', 'Tinghir', 'Tiznit', 'Youssoufia', 'Zagora'],
  },
  {
    code: 'TZ',
    name: 'Tanzania',
    currency: 'Tanzanian Shilling',
    currencyCode: 'TZS',
    vatRate: 18,
    taxName: 'VAT',
    phonePrefix: '+255',
    provinces: ['Arusha', 'Dar es Salaam', 'Dodoma', 'Geita', 'Iringa', 'Kagera', 'Katavi', 'Kigoma', 'Kilimanjaro', 'Lindi', 'Manyara', 'Mara', 'Mbeya', 'Morogoro', 'Mtwara', 'Mwanza', 'Njombe', 'Pemba North', 'Pemba South', 'Pwani', 'Rukwa', 'Ruvuma', 'Shinyanga', 'Simiyu', 'Singida', 'Songwe', 'Tabora', 'Tanga', 'Zanzibar North', 'Zanzibar South', 'Zanzibar West'],
  },
  {
    code: 'UG',
    name: 'Uganda',
    currency: 'Ugandan Shilling',
    currencyCode: 'UGX',
    vatRate: 18,
    taxName: 'VAT',
    phonePrefix: '+256',
    provinces: ['Abim', 'Adjumani', 'Agago', 'Alebtong', 'Amolatar', 'Amudat', 'Amuria', 'Amuru', 'Apac', 'Arua', 'Budaka', 'Bududa', 'Bugiri', 'Bugweri', 'Bukedea', 'Bukwo', 'Bulambuli', 'Buliisa', 'Bundibugyo', 'Bunyoro', 'Bushenyi', 'Busia', 'Butaleja', 'Butambala', 'Buvuma', 'Buyende', 'Dokolo', 'Gomba', 'Gulu', 'Hoima', 'Ibanda', 'Iganga', 'Isingiro', 'Jinja', 'Kaabong', 'Kabale', 'Kabarole', 'Kaberamaido', 'Kagadi', 'Kakumiro', 'Kalangala', 'Kaliro', 'Kalungu', 'Kampala', 'Kamuli', 'Kamwenge', 'Kanungu', 'Kapchorwa', 'Kapelebyong', 'Karenga', 'Kasanda', 'Kasese', 'Katakwi', 'Kayunga', 'Kibaale', 'Kiboga', 'Kibuku', 'Kikuube', 'Kiruhura', 'Kiryandongo', 'Kisoro', 'Kitagwenda', 'Kitgum', 'Koboko', 'Kole', 'Kotido', 'Kumi', 'Kwania', 'Kween', 'Kyankwanzi', 'Kyegegwa', 'Kyenjojo', 'Kyotera', 'Lamwo', 'Lira', 'Luuka', 'Luweero', 'Lwengo', 'Lyantonde', 'Manafwa', 'Maracha', 'Masaka', 'Masindi', 'Mayuge', 'Mbale', 'Mbarara', 'Mitooma', 'Mityana', 'Moroto', 'Moyo', 'Mpigi', 'Mubende', 'Mukono', 'Nabilatuk', 'Nakapiripirit', 'Nakaseke', 'Nakasongola', 'Namayingo', 'Namisindwa', 'Namutumba', 'Napak', 'Nebbi', 'Ngora', 'Ntoroko', 'Ntungamo', 'Nwoya', 'Obongi', 'Omoro', 'Otuke', 'Oyam', 'Pader', 'Pakwach', 'Pallisa', 'Rakai', 'Rubanda', 'Rubirizi', 'Rukiga', 'Rukungiri', 'Rwampara', 'Sembabule', 'Serere', 'Sheema', 'Sironko', 'Soroti', 'Tororo', 'Terego', 'Wakiso', 'Yumbe', 'Zombo'],
  },
  {
    code: 'ET',
    name: 'Ethiopia',
    currency: 'Ethiopian Birr',
    currencyCode: 'ETB',
    vatRate: 15,
    taxName: 'VAT',
    phonePrefix: '+251',
    provinces: ['Addis Ababa', 'Afar', 'Amhara', 'Benishangul-Gumuz', 'Dire Dawa', 'Gambela', 'Harari', 'Oromia', 'Sidama', 'Somali', 'South West Ethiopia', 'Southern Nations', 'Tigray'],
  },
  {
    code: 'BW',
    name: 'Botswana',
    currency: 'Botswana Pula',
    currencyCode: 'BWP',
    vatRate: 12,
    taxName: 'VAT',
    phonePrefix: '+267',
    provinces: ['Central', 'Chobe', 'Francistown', 'Gaborone', 'Ghanzi', 'Jwaneng', 'Kgalagadi', 'Kgatleng', 'Kweneng', 'Lobatse', 'North East', 'North West', 'Selibe Phikwe', 'South East', 'Southern', 'Sowa'],
  },
  {
    code: 'ZM',
    name: 'Zambia',
    currency: 'Zambian Kwacha',
    currencyCode: 'ZMW',
    vatRate: 16,
    taxName: 'VAT',
    phonePrefix: '+260',
    provinces: ['Central', 'Copperbelt', 'Eastern', 'Luapula', 'Lusaka', 'Muchinga', 'Northern', 'North-Western', 'Southern', 'Western'],
  },
  {
    code: 'ZW',
    name: 'Zimbabwe',
    currency: 'Zimbabwe Gold',
    currencyCode: 'ZWG',
    vatRate: 14.5,
    taxName: 'VAT',
    phonePrefix: '+263',
    provinces: ['Bulawayo', 'Harare', 'Manicaland', 'Mashonaland Central', 'Mashonaland East', 'Mashonaland West', 'Masvingo', 'Matabeleland North', 'Matabeleland South', 'Midlands'],
  },
  {
    code: 'MZ',
    name: 'Mozambique',
    currency: 'Mozambican Metical',
    currencyCode: 'MZN',
    vatRate: 17,
    taxName: 'IVA',
    phonePrefix: '+258',
    provinces: ['Cabo Delgado', 'Gaza', 'Inhambane', 'Manica', 'Maputo', 'Maputo City', 'Nampula', 'Niassa', 'Sofala', 'Tete', 'Zambezia'],
  },
  {
    code: 'AO',
    name: 'Angola',
    currency: 'Angolan Kwanza',
    currencyCode: 'AOA',
    vatRate: 14,
    taxName: 'IVA',
    phonePrefix: '+244',
    provinces: ['Bengo', 'Benguela', 'Bie', 'Cabinda', 'Cuando Cubango', 'Cuanza Norte', 'Cuanza Sul', 'Cunene', 'Huambo', 'Huila', 'Luanda', 'Lunda Norte', 'Lunda Sul', 'Malanje', 'Moxico', 'Namibe', 'Uige', 'Zaire'],
  },
  {
    code: 'SN',
    name: 'Senegal',
    currency: 'West African CFA Franc',
    currencyCode: 'XOF',
    vatRate: 18,
    taxName: 'VAT',
    phonePrefix: '+221',
    provinces: ['Dakar', 'Diourbel', 'Fatick', 'Kaffrine', 'Kaolack', 'Kedougou', 'Kolda', 'Louga', 'Matam', 'Saint-Louis', 'Sedhiou', 'Tambacounda', 'Thies', 'Ziguinchor'],
  },
  {
    code: 'CI',
    name: "Cote d'Ivoire",
    currency: 'West African CFA Franc',
    currencyCode: 'XOF',
    vatRate: 18,
    taxName: 'VAT',
    phonePrefix: '+225',
    provinces: ['Abidjan', 'Bas-Sassandra', 'Comoe', 'Denguele', 'Goh-Djiboua', 'Lacs', 'Lagunes', 'Montagnes', 'Sassandra-Marahoue', 'Savanes', 'Vallee du Bandama', 'Woroba', 'Yamoussoukro', 'Zanzan'],
  },
  {
    code: 'CM',
    name: 'Cameroon',
    currency: 'Central African CFA Franc',
    currencyCode: 'XAF',
    vatRate: 19.25,
    taxName: 'VAT',
    phonePrefix: '+237',
    provinces: ['Adamawa', 'Centre', 'East', 'Far North', 'Littoral', 'North', 'North West', 'South', 'South West', 'West'],
  },
  {
    code: 'RW',
    name: 'Rwanda',
    currency: 'Rwandan Franc',
    currencyCode: 'RWF',
    vatRate: 18,
    taxName: 'VAT',
    phonePrefix: '+250',
    provinces: ['City of Kigali', 'Eastern', 'Northern', 'Southern', 'Western'],
  },
];

export const BUSINESS_TYPES = [
  { value: 'sole_proprietorship', label: 'Sole Proprietorship' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'llc', label: 'Limited Liability Company (LLC)' },
  { value: 'private_company', label: 'Private Company (Pty) Ltd' },
  { value: 'public_company', label: 'Public Company (Ltd)' },
  { value: 'nonprofit', label: 'Non-Profit Organisation' },
  { value: 'cooperative', label: 'Cooperative' },
  { value: 'trust', label: 'Trust' },
];
