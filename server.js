const http = require('http');
const url = require('url');

// ─── MOCK DATA ───────────────────────────────────────────────────────────────

const mockUser = {
  id: 1, email: 'ali@kinsyn.com', phone: '+1 555 123 4567', dob: 946684800,
  gender: 'M', isSms: true, firstName: 'Muhammad Ali', lastName: 'Shah',
  middleName: null, displayName: 'Ali Shah', insuranceCardFront: null,
  insuranceCardBack: null, idPicture: null, document: null,
  alternativeEmail: '', useAlternativeEmail: false,
  timezone: { label: 'Pakistan Standard Time', selected: true, valid: true, value: 'Asia/Karachi' },
  addresses: {
    shippingAddress: { addressFirstName: 'Muhammad Ali', addressLastName: 'Shah', countryCode: 'US', administrativeArea: 'CA', locality: 'Los Angeles', postalCode: '90001', addressLine1: '123 Health St', addressLine2: null, addressLine3: null, id: 1, phone: '+1 555 123 4567' },
    billingAddress: { addressFirstName: 'Muhammad Ali', addressLastName: 'Shah', countryCode: 'US', administrativeArea: 'CA', locality: 'Los Angeles', postalCode: '90001', addressLine1: '123 Health St', addressLine2: null, addressLine3: null, id: 2, phone: '+1 555 123 4567' },
  },
  consentEmailGeneralMarketing: true, consentEmailPersonalizedQuiz: true,
  consentEmailPersonalizedHealth: true, consentSmsMarketing: true,
  consentSmsTransactional: true, smsStop: false,
};

const mockProfile = {
  user: mockUser, profession: { label: '', selected: false, valid: true, value: '' },
  avatar: null, signature: '', isPharmacyAvailability: true, hasPharmacyAccess: true,
  isProgressAvailability: true,
  timeZone: { label: 'Pakistan Standard Time', value: 'Asia/Karachi', options: [{ label: 'Pacific Time', selected: false, valid: true, value: 'America/Los_Angeles' }, { label: 'Eastern Time', selected: false, valid: true, value: 'America/New_York' }, { label: 'Pakistan Standard Time', selected: true, valid: true, value: 'Asia/Karachi' }] },
  shipping: { name: 'Muhammad Ali Shah', phone: '+1 555 123 4567', address: { line1: '123 Health St', line2: null, city: 'Los Angeles', state: 'CA', postalCode: '90001', country: 'US' } },
  setupIntent: { clientSecret: 'mock_secret_abc123' },
  completedSubmissions: ['weight-management', 'longevity'], hasCompletedOnboarding: true,
};

const mockTreatments = [
  { id: 1, status: 'active', reviewStatus: 'approved', name: 'Weight Management Program', dateCreated: '2024-01-15T10:00:00Z', dateApproved: '2024-01-20T10:00:00Z', dateDeclined: null, dateUpdated: '2024-06-01T10:00:00Z', categorySlug: 'weight-management', patientId: 1, providerId: 10, subscriptionId: 100, chatId: 1, renewalSubmissionId: null, isRenewalSubmissionRequired: false, approvedBy: 'Dr. Sarah Johnson', journeys: ['weight-management'], provider: { fullName: 'Dr. Sarah Johnson', id: 10, profession: { label: 'MD', selected: true, valid: true, value: 'MD' }, photo: null }, subscription: { id: 100, currency: 'USD', dateSubscription: '2024-01-20T10:00:00Z', paymentIntentStatus: null, items: [{ amount: 199.00, dateCreated: '2024-01-15T10:00:00Z', dateUpdated: '2024-06-01T10:00:00Z', id: 101, productId: 1, quantity: 1, refExternal: 'SUB-ITEM-001', total: 199.00, subtotal: 199.00, discount: null, variantId: 1, variant: { id: 1, title: '2.5mg', price: 199.00, sku: 'SEM-2.5', dosage: 2.5, dosageUnit: 'mg', quantity: 1 }, product: { id: 1, type: 'treatment', productType: ['Injection'], heading: 'Semaglutide Injection', clarification: 'Weight Management', title: 'Semaglutide 2.5mg', display: true, fullfillmentType: 'pharmacy', shippingAmount: 0, url: '/products/semaglutide', rxOnly: true, onlyForPrescribedPatients: true, image: null, isMain: true, variants: [{ id: 1, title: '2.5mg', price: 199.00, sku: 'SEM-2.5', dosage: 2.5, dosageUnit: 'mg', quantity: 1 }], dosages: [2.5, 5.0], dosageUnit: 'mg', quantityList: [1], injectionAck: true, gender: ['M', 'F'], shippable: true, status: 'live', isDisplayedFromPrescription: true, quizCategory: { id: 1, slug: 'weight-management', title: 'Weight Management' } } }], itemsChanges: [], dateCancelled: null, dateCreated: '2024-01-20T10:00:00Z', dateNext: '2024-07-20T10:00:00Z', dateStarted: '2024-01-20T10:00:00Z', refExternal: 'CH-SUB-001', status: 'active', userId: 1, isPaymentFailed: false, cycle: 6, statusComment: null, meta: null }, prescriptions: [{ id: 1, productId: 1, dosage: 2.5, dosageUnit: 'mg', status: 1, product: { id: 1, productActiveIngredient: 'Semaglutide', title: 'Semaglutide 2.5mg', description: 'GLP-1 receptor agonist for weight management', url: '/products/semaglutide', image: null, isMain: true, rxOnly: true, shippable: true, planTitle: 'Monthly Plan', planId: 1, isDisplayedFromPrescription: true } }], submission: null, actionHistory: { action: 'approved', createdAt: '2024-01-20T10:00:00Z', createdBy: 'Dr. Sarah Johnson', createdById: 10, id: 1, provider: 'Dr. Sarah Johnson', providerId: 10, treatmentId: 1 } },
  { id: 2, status: 'active', reviewStatus: 'approved', name: 'Longevity Program', dateCreated: '2024-03-01T10:00:00Z', dateApproved: '2024-03-05T10:00:00Z', dateDeclined: null, dateUpdated: '2024-06-01T10:00:00Z', categorySlug: 'longevity', patientId: 1, providerId: 11, subscriptionId: 101, chatId: 2, renewalSubmissionId: null, isRenewalSubmissionRequired: false, approvedBy: 'Dr. Michael Chen', journeys: ['longevity'], provider: { fullName: 'Dr. Michael Chen', id: 11, profession: { label: 'MD', selected: true, valid: true, value: 'MD' }, photo: null }, subscription: { id: 101, currency: 'USD', dateSubscription: '2024-03-05T10:00:00Z', paymentIntentStatus: null, items: [{ amount: 299.00, dateCreated: '2024-03-01T10:00:00Z', dateUpdated: '2024-06-01T10:00:00Z', id: 102, productId: 2, quantity: 1, refExternal: 'SUB-ITEM-002', total: 299.00, subtotal: 299.00, discount: null, variantId: 2, variant: { id: 2, title: 'Monthly', price: 299.00, sku: 'LON-001', dosage: null, dosageUnit: null, quantity: 1 }, product: { id: 2, type: 'treatment', productType: ['Pill'], heading: 'Longevity Plan', clarification: 'Longevity', title: 'Longevity Monthly Plan', display: true, fullfillmentType: 'pharmacy', shippingAmount: 0, url: '/products/longevity', rxOnly: false, onlyForPrescribedPatients: false, image: null, isMain: true, variants: [{ id: 2, title: 'Monthly', price: 299.00, sku: 'LON-001', dosage: null, dosageUnit: null, quantity: 1 }], dosages: [], dosageUnit: null, quantityList: [1], injectionAck: false, gender: ['M', 'F'], shippable: true, status: 'live', isDisplayedFromPrescription: false, quizCategory: { id: 2, slug: 'longevity', title: 'Longevity' } } }], itemsChanges: [], dateCancelled: null, dateCreated: '2024-03-05T10:00:00Z', dateNext: '2024-07-05T10:00:00Z', dateStarted: '2024-03-05T10:00:00Z', refExternal: 'CH-SUB-002', status: 'active', userId: 1, isPaymentFailed: false, cycle: 4, statusComment: null, meta: null }, prescriptions: [], submission: null, actionHistory: { action: 'approved', createdAt: '2024-03-05T10:00:00Z', createdBy: 'Dr. Michael Chen', createdById: 11, id: 2, provider: 'Dr. Michael Chen', providerId: 11, treatmentId: 2 } },
];

const mockChats = [
  { id: 1, category: 'weight-management', countUnreadMessage: 2, dateDeleted: null, lastPatientMessage: { id: 10, chatId: 1, user: { id: 1, firstName: 'Muhammad Ali', lastName: 'Shah', avatar: null, roles: ['patients'] }, message: 'When should I take my next dose?', attachments: [], isPatient: true, isReadByProvider: false, isReadByPatient: true, dateCreated: '2024-06-18T14:00:00Z' }, lastProviderMessage: { id: 9, chatId: 1, user: { id: 10, firstName: 'Sarah', lastName: 'Johnson', avatar: null, profession: 'MD', roles: ['providers'] }, message: 'Please take your medication with your morning meal.', attachments: [], isPatient: false, isReadByProvider: true, isReadByPatient: true, dateCreated: '2024-06-17T10:00:00Z' }, staff: { id: 10, username: 'dr.johnson', npi: '1234567890', avatar: null, providerSignature: '', providerDisplayName: 'Dr. Sarah Johnson', profession: 'MD', deaNumber: 'BJ1234563', fax: '+1 555 000 1234' } },
  { id: 2, category: 'longevity', countUnreadMessage: 0, dateDeleted: null, lastPatientMessage: null, lastProviderMessage: { id: 5, chatId: 2, user: { id: 11, firstName: 'Michael', lastName: 'Chen', avatar: null, profession: 'MD', roles: ['providers'] }, message: 'Your lab results look great! Keep up the good work.', attachments: [], isPatient: false, isReadByProvider: true, isReadByPatient: true, dateCreated: '2024-06-10T09:00:00Z' }, staff: { id: 11, username: 'dr.chen', npi: '0987654321', avatar: null, providerSignature: '', providerDisplayName: 'Dr. Michael Chen', profession: 'MD', deaNumber: 'BC9876541', fax: '+1 555 000 5678' } },
];

const mockChatMessages = {
  1: [
    { id: 1, chatId: 1, user: { id: 10, firstName: 'Sarah', lastName: 'Johnson', avatar: null, profession: 'MD', roles: ['providers'] }, message: 'Welcome to Kinsyn! I am Dr. Sarah Johnson, your weight management specialist.', attachments: [], isPatient: false, isReadByProvider: true, isReadByPatient: true, dateCreated: '2024-01-21T09:00:00Z' },
    { id: 2, chatId: 1, user: { id: 1, firstName: 'Muhammad Ali', lastName: 'Shah', avatar: null, roles: ['patients'] }, message: 'Thank you Dr. Johnson! I am excited to start this journey.', attachments: [], isPatient: true, isReadByProvider: true, isReadByPatient: true, dateCreated: '2024-01-21T09:30:00Z' },
    { id: 9, chatId: 1, user: { id: 10, firstName: 'Sarah', lastName: 'Johnson', avatar: null, profession: 'MD', roles: ['providers'] }, message: 'Please take your medication with your morning meal.', attachments: [], isPatient: false, isReadByProvider: true, isReadByPatient: true, dateCreated: '2024-06-17T10:00:00Z' },
    { id: 10, chatId: 1, user: { id: 1, firstName: 'Muhammad Ali', lastName: 'Shah', avatar: null, roles: ['patients'] }, message: 'When should I take my next dose?', attachments: [], isPatient: true, isReadByProvider: false, isReadByPatient: true, dateCreated: '2024-06-18T14:00:00Z' },
  ],
  2: [
    { id: 4, chatId: 2, user: { id: 11, firstName: 'Michael', lastName: 'Chen', avatar: null, profession: 'MD', roles: ['providers'] }, message: 'Hello! I am Dr. Michael Chen. I will be guiding your longevity program.', attachments: [], isPatient: false, isReadByProvider: true, isReadByPatient: true, dateCreated: '2024-03-06T09:00:00Z' },
    { id: 5, chatId: 2, user: { id: 11, firstName: 'Michael', lastName: 'Chen', avatar: null, profession: 'MD', roles: ['providers'] }, message: 'Your lab results look great! Keep up the good work.', attachments: [], isPatient: false, isReadByProvider: true, isReadByPatient: true, dateCreated: '2024-06-10T09:00:00Z' },
  ],
};

const mockShipments = { orders: [{ id: 1001, refExternal: 'ORD-2024-001', total: 199.00, discountTotal: 199.00, subtotal: 199.00, discountSubTotal: 199.00, shipping: 0, discount: 0, dateCreated: '2024-06-01T10:00:00Z', dateShipped: '2024-06-03T10:00:00Z', status: 'delivered', trackingNumber: '1Z999AA10123456784', trackingUrl: 'https://ups.com/track?num=1Z999AA10123456784', currency: 'USD', patient: { id: 1, fullName: 'Muhammad Ali Shah' }, billingAddress: { zip: '90001', city: 'Los Angeles', email: 'ali@kinsyn.com', line1: '123 Health St', line2: '', phone: '+1 555 123 4567', state: 'CA', object: 'billing_address', country: 'US', validation_status: 'validated', state_code: 'CA', first_name: 'Muhammad Ali', last_name: 'Shah' }, shippingAddress: { zip: '90001', city: 'Los Angeles', email: 'ali@kinsyn.com', line1: '123 Health St', line2: '', phone: '+1 555 123 4567', state: 'CA', object: 'shipping_address', country: 'US', validation_status: 'validated', state_code: 'CA', first_name: 'Muhammad Ali', last_name: 'Shah' }, orderItems: [{ id: 1, productType: 'Injection', status: 'delivered', productImage: null, description: 'Semaglutide 2.5mg', trackingUrl: 'https://ups.com/track?num=1Z999AA10123456784', amount: 199.00, amountPaid: 199.00, discountAmount: null, quantity: 1, productClarification: 'Weight Management', image: null, productId: 1, refExternal: 'ITEM-001', dateCompleted: '2024-06-05T10:00:00Z', dateShipped: '2024-06-03T10:00:00Z', url: '/products/semaglutide', productVariant: null, product: { quizCategories: ['weight-management'] }, productCategorySlug: 'weight-management' }], invoiceId: 2001, invoice: { id: 2001, refExternal: 'INV-2024-001', dateCreated: '2024-06-01T10:00:00Z', subscription: null } }, { id: 1002, refExternal: 'ORD-2024-002', total: 199.00, discountTotal: 199.00, subtotal: 199.00, discountSubTotal: 199.00, shipping: 0, discount: 0, dateCreated: '2024-05-01T10:00:00Z', dateShipped: '2024-05-03T10:00:00Z', status: 'delivered', trackingNumber: '1Z999AA10123456785', trackingUrl: 'https://ups.com/track?num=1Z999AA10123456785', currency: 'USD', patient: { id: 1, fullName: 'Muhammad Ali Shah' }, billingAddress: { zip: '90001', city: 'Los Angeles', email: 'ali@kinsyn.com', line1: '123 Health St', line2: '', phone: '+1 555 123 4567', state: 'CA', object: 'billing_address', country: 'US', validation_status: 'validated', state_code: 'CA', first_name: 'Muhammad Ali', last_name: 'Shah' }, shippingAddress: { zip: '90001', city: 'Los Angeles', email: 'ali@kinsyn.com', line1: '123 Health St', line2: '', phone: '+1 555 123 4567', state: 'CA', object: 'shipping_address', country: 'US', validation_status: 'validated', state_code: 'CA', first_name: 'Muhammad Ali', last_name: 'Shah' }, orderItems: [{ id: 2, productType: 'Injection', status: 'delivered', productImage: null, description: 'Semaglutide 2.5mg', trackingUrl: 'https://ups.com/track?num=1Z999AA10123456785', amount: 199.00, amountPaid: 199.00, discountAmount: null, quantity: 1, productClarification: 'Weight Management', image: null, productId: 1, refExternal: 'ITEM-002', dateCompleted: '2024-05-05T10:00:00Z', dateShipped: '2024-05-03T10:00:00Z', url: '/products/semaglutide', productVariant: null, product: { quizCategories: ['weight-management'] }, productCategorySlug: 'weight-management' }], invoiceId: 2002, invoice: { id: 2002, refExternal: 'INV-2024-002', dateCreated: '2024-05-01T10:00:00Z', subscription: null } }], years: [2024] };

const mockPharmacy = { disabled: false, categories: [{ id: 1, handle: 'weight-management', title: 'Weight Management', heading: 'Manage Your Weight', categoryPath: '/pharmacy/category/weight-management', completed: true, image: null, pharmacyThumb: null, pharmacyDetail: null, pharmacySlogan: 'Clinically proven solutions', preview: null }, { id: 2, handle: 'longevity', title: 'Longevity', heading: 'Live Longer, Better', categoryPath: '/pharmacy/category/longevity', completed: true, image: null, pharmacyThumb: null, pharmacyDetail: null, pharmacySlogan: 'Science-backed longevity', preview: null }, { id: 3, handle: 'dermatology', title: 'Dermatology', heading: 'Skin Health', categoryPath: '/pharmacy/category/dermatology', completed: false, image: null, pharmacyThumb: null, pharmacyDetail: null, pharmacySlogan: 'Radiant skin solutions', preview: null }], products: [{ id: 1, title: 'Semaglutide 2.5mg', label: 'Semaglutide', heading: 'GLP-1 Weight Loss Injection', underheading: 'Clinically proven weekly injection', description: 'Semaglutide is a GLP-1 receptor agonist that helps reduce appetite and promote weight loss.', clarification: 'Weight Management', display: true, dosageUnit: 'mg', dosages: ['2.5', '5.0'], quantityList: [1], fullfillmentType: 'pharmacy', gender: ['M', 'F'], image: null, injectionAck: true, isPopular: true, onlyForPrescribedPatients: true, productType: ['Injection'], rxOnly: true, shippable: true, status: 'live', type: 'treatment', url: '/products/semaglutide', isDisplayedFromPrescription: true, isQuizCategoryCompleted: true, isQuizCategoryApproved: true, quizCategory: { id: 1, slug: 'weight-management', title: 'Weight Management' }, currentPlan: { amount: 199, id: 1, productId: 1, quantity: 1, subscriptionId: 100, total: 199, variant: { id: 1, title: '2.5mg', price: 199, sku: 'SEM-2.5', dosage: 2.5, dosageUnit: 'mg', quantity: 1 }, variantId: 1, treatmentId: 1 }, variants: [{ id: 1, title: '2.5mg / Monthly', price: 199, sku: 'SEM-2.5', dosage: 2.5, dosageUnit: 'mg', quantity: 1 }, { id: 3, title: '5.0mg / Monthly', price: 249, sku: 'SEM-5.0', dosage: 5.0, dosageUnit: 'mg', quantity: 1 }] }, { id: 2, title: 'Longevity Monthly Plan', label: 'Longevity', heading: 'Comprehensive Longevity', underheading: 'Science-backed longevity protocol', description: 'A comprehensive longevity plan combining the latest research in anti-aging medicine.', clarification: 'Longevity', display: true, dosageUnit: null, dosages: [], quantityList: [1], fullfillmentType: 'pharmacy', gender: ['M', 'F'], image: null, injectionAck: false, isPopular: true, onlyForPrescribedPatients: false, productType: ['Pill'], rxOnly: false, shippable: true, status: 'live', type: 'treatment', url: '/products/longevity', isDisplayedFromPrescription: false, isQuizCategoryCompleted: true, isQuizCategoryApproved: true, quizCategory: { id: 2, slug: 'longevity', title: 'Longevity' }, currentPlan: null, variants: [{ id: 2, title: 'Monthly', price: 299, sku: 'LON-001', dosage: null, dosageUnit: null, quantity: 1 }] }] };

const mockBiomarkers = { summary: { inRange: 18, outOfRange: 3, improving: 5, description: 'Most of your biomarkers are within healthy range.', insights: 'Your metabolic markers have improved significantly over the past 3 months.', createdAt: '2024-06-01T10:00:00Z' }, categories: [{ name: 'Metabolic Panel', slug: 'metabolic', inRange: 6, outOfRange: 1, improving: 2, about: 'Measures key metabolic functions', description: 'Your metabolic panel reflects overall health.', data: [{ rangeDescription: 'Normal', parameterName: 'Blood Glucose', parameterValue: '95', parameterSubname: 'Fasting', units: 'mg/dL', inRange: true, referenceRange: '70-99', clinicalComments: 'Within normal range', insight: 'Your glucose levels are well-controlled.', about: 'Blood glucose measures sugar in your blood.', whyItMatters: 'High glucose can lead to diabetes.', progress: [{ date: '2024-03-01', value: '110' }, { date: '2024-06-01', value: '95' }], isImproved: true, previousValues: [{ date: '2024-03-01', value: '110' }] }, { rangeDescription: 'Normal', parameterName: 'HbA1c', parameterValue: '5.4', parameterSubname: null, units: '%', inRange: true, referenceRange: '<5.7', clinicalComments: 'Normal', insight: 'Your A1c indicates good blood sugar control.', about: 'HbA1c reflects average blood sugar over 3 months.', whyItMatters: 'Elevated HbA1c indicates risk of diabetes.', progress: [{ date: '2024-03-01', value: '5.8' }, { date: '2024-06-01', value: '5.4' }], isImproved: true, previousValues: [] }, { rangeDescription: 'Slightly High', parameterName: 'Triglycerides', parameterValue: '165', parameterSubname: null, units: 'mg/dL', inRange: false, referenceRange: '<150', clinicalComments: 'Borderline high', insight: 'Reduce refined carbohydrates and increase omega-3s.', about: 'Triglycerides are fats in the blood.', whyItMatters: 'High triglycerides increase cardiovascular risk.', progress: [{ date: '2024-03-01', value: '185' }, { date: '2024-06-01', value: '165' }], isImproved: true, previousValues: [] }] }, { name: 'Lipid Panel', slug: 'lipids', inRange: 3, outOfRange: 0, improving: 1, about: 'Cholesterol and fat levels', description: 'Heart health markers.', data: [{ rangeDescription: 'Normal', parameterName: 'Total Cholesterol', parameterValue: '185', parameterSubname: null, units: 'mg/dL', inRange: true, referenceRange: '<200', clinicalComments: 'Desirable', insight: 'Your cholesterol is in a healthy range.', about: 'Total cholesterol is a measure of all cholesterol types.', whyItMatters: 'High cholesterol increases heart disease risk.', progress: [{ date: '2024-06-01', value: '185' }], isImproved: false, previousValues: [] }, { rangeDescription: 'Normal', parameterName: 'HDL', parameterValue: '52', parameterSubname: null, units: 'mg/dL', inRange: true, referenceRange: '>40', clinicalComments: 'Good', insight: 'Good HDL levels protect your heart.', about: 'HDL is the good cholesterol.', whyItMatters: 'Higher HDL reduces cardiovascular risk.', progress: [{ date: '2024-06-01', value: '52' }], isImproved: false, previousValues: [] }] }] };

const mockProgress = [];
const mockCart = { id: 1, items: [], total: 0, subtotal: 0, discount: 0, currency: 'USD', coupons: [] };

// ─── ROUTER ──────────────────────────────────────────────────────────────────

const routes = {};

const ok = (data) => JSON.stringify({ status: 'success', message: 'ok', data });
const okNew = (data, pagination = null) => JSON.stringify({ status: 'success', data, ...(pagination && { pagination }) });

function route(method, path, handler) {
  if (!routes[method]) routes[method] = [];
  routes[method].push({ path, handler });
}

function matchRoute(method, reqPath) {
  const list = routes[method] || [];
  for (const r of list) {
    if (typeof r.path === 'string' && r.path === reqPath) return { handler: r.handler, params: {} };
    if (r.path instanceof RegExp) {
      const m = reqPath.match(r.path);
      if (m) return { handler: r.handler, params: m.groups || {} };
    }
  }
  return null;
}

// ─── ROUTES ──────────────────────────────────────────────────────────────────

// Auth
route('POST', '/api/v1/users/session-info', () => ok({ csrfTokenName: 'CRAFT_CSRF_TOKEN', csrfTokenValue: 'mock_csrf_token', email: 'ali@kinsyn.com', groups: ['patients'], id: 1, isGuest: false, isPatient: true, isProvider: false, isProviderUser: false, returnUrl: '/', timeout: 3600, uid: 'mock-uid-001', username: 'ali@kinsyn.com' }));
route('POST', '/actions/users/login', (p, b) => ok({ csrfTokenValue: 'mock_csrf_token', modelName: 'users', returnUrl: '/portal', user: { id: 1, fullName: 'Muhammad Ali Shah', email: b?.loginName || 'ali@kinsyn.com', avatar: null, phone: '+1 555 123 4567', photo: null, avatarUrl: null, document: null, insuranceCardFront: null, insuranceCardBack: null, idPicture: null, userStatus: 'active', roles: ['patients'], profession: null } }));
route('POST', '/api/v1/users/forgot-password', () => JSON.stringify({ message: 'Reset link sent.' }));
route('POST', '/api/v1/users/register', (p, b) => ok({ csrfTokenName: 'CRAFT_CSRF_TOKEN', csrfTokenValue: 'mock_csrf_new', email: b?.email, groups: ['patients'], id: 2, isGuest: false, isPatient: true, isProvider: false, isProviderUser: false, returnUrl: '/portal', timeout: 3600, uid: 'mock-uid-002', username: b?.email }));
route('POST', '/api/v1/users/send-email-verification', () => ok(true));
route('POST', '/api/v1/users/update-password', () => ok({ status: 'success' }));
route('GET',  '/api/v1/users/get-auth-methods', () => ok([]));
route('GET',  '/api/v1/users/get-totp-secret', () => ok({ secret: 'MOCK_TOTP_SECRET', qr: '' }));
route('POST', '/api/v1/users/verify-totp', () => ok({ message: 'Verified', redirect: null }));
route('POST', '/api/v1/users/disable-totp', () => ok({ message: 'Disabled', success: true }));
route('POST', '/actions/users/save-address', () => ok([]));
route('POST', '/actions/users/set-password', () => JSON.stringify({ status: 'success' }));
route('POST', '/api/v1/document/photo', () => ok('https://example.com/avatar.jpg'));

// Profile
route('GET', '/api/v1/profile', () => ok(mockProfile));
route('PUT', '/api/v1/profile', () => ok(mockProfile));
route('PUT', '/api/v1/profile/complete-onboarding', () => ok({ success: true }));
route('GET', '/api/v2/profile/payment-methods', () => ok({ paymentMethods: [{ id: 'pm_mock_visa', type: 'card', brand: 'visa', last4: '4242', expiry_month: 12, expiry_year: 2027, isPrimary: true }] }));
route('POST', '/api/v2/profile/create-payment-method', () => ok([]));
route('DELETE', '/api/v2/profile/payment-method', () => ok([]));
route('PUT', '/api/v2/profile/primary-payment-method', () => ok([]));
route('GET', '/api/v1/profile/my-pharmacy', () => ok(null));

// Treatments
route('GET', '/api/v1/treatments-v2', () => ok(mockTreatments));
route('GET', /^\/api\/v1\/treatments\/(?<id>\d+)$/, (p) => ok(mockTreatments.find(t => t.id === parseInt(p.id)) || mockTreatments[0]));
route('PUT', /^\/api\/v1\/treatments\/(?<id>\d+)\/modify-request$/, () => ok([]));
route('PUT', /^\/api\/v1\/treatments\/(?<id>\d+)\/cancel-v2$/, () => ok([]));
route('POST', /^\/api\/v1\/treatments\/(?<id>\d+)\/resume$/, () => ok([]));
route('PUT', /^\/api\/v1\/treatments\/(?<id>\d+)\/remove-addon$/, () => ok(mockTreatments[0]));
route('POST', /^\/api\/v2\/treatments\/(?<id>\d+)\/approve-membership$/, () => ok([]));
route('GET', '/api/v1/retention/get-key', () => ok({ key: 'mock_retention_key_abc' }));
route('POST', '/api/v1/retention/accept-offer', () => ok({}));
route('POST', '/api/v1/retention/cancel', () => ok({}));

// Chats
route('GET', '/api/v3/patient/chats', () => okNew(mockChats));
route('GET', /^\/api\/v3\/patient\/chats\/(?<chatId>\d+)\/messages$/, (p) => { const msgs = mockChatMessages[parseInt(p.chatId)] || []; return okNew(msgs, { total: msgs.length, perPage: 20, currentPage: 1, lastPage: 1 }); });
route('GET', '/api/v1/chats/last-chat-message-from-provider', () => ok(mockChats[0].lastProviderMessage));
route('POST', '/api/v1/chats/create-message', (p, b) => { const chatId = b?.chatId || 1; const msg = { id: Date.now(), chatId, user: { id: 1, firstName: 'Muhammad Ali', lastName: 'Shah', avatar: null, roles: ['patients'] }, message: b?.message || '', attachments: [], isPatient: true, isReadByProvider: false, isReadByPatient: true, dateCreated: new Date().toISOString() }; if (mockChatMessages[chatId]) mockChatMessages[chatId].push(msg); return ok(msg); });

// Shipments
route('GET', '/api/v2/shipments/groups', () => ok(mockShipments));
route('GET', /^\/api\/v2\/shipments\/(?<id>\d+)$/, (p) => ok(mockShipments.orders.find(o => o.id === parseInt(p.id)) || mockShipments.orders[0]));
route('GET', /^\/api\/v1\/invoice\/(?<id>\d+)\/download$/, () => ok({ url: 'https://example.com/invoice.pdf' }));

// Pharmacy
route('GET', '/api/v1/pharmacy', () => ok(mockPharmacy));

// Cart
route('GET', '/api/v1/cart', () => ok(mockCart));
route('PUT', '/api/v1/cart', () => ok(mockCart));
route('PUT', '/api/v1/cart/update-item', () => ok(mockCart));
route('PUT', '/api/v1/cart/remove-item', () => ok(mockCart));
route('PUT', '/api/v1/cart/remove-all', () => ok(mockCart));
route('POST', '/api/v1/cart/add-coupon', () => ok(mockCart));
route('PUT', '/api/v1/cart/remove-coupon', () => ok(mockCart));
route('POST', '/api/v1/cart/create-payment-intent', () => ok({ clientSecret: 'pi_mock_secret_abc' }));

// Health Insights
route('GET', '/api/v3/patient/health-insights', () => ok({ conditions: [{ id: 'cond-1', title: 'Metabolic Health', bodyPart: 'abdomen', shortRecommendation: 'Maintain healthy blood sugar levels', conditionName: 'Metabolic Syndrome', icd10Code: 'E88.81', updatedAt: '2024-06-01T10:00:00Z', createdAt: '2024-01-15T10:00:00Z', recommendation: ['Regular exercise', 'Balanced diet', 'Monitor blood glucose'], summary: { status: 'improving', whyItMatters: 'Metabolic health affects energy, weight, and disease risk.' }, findings: { diagnosis: 'Mild metabolic syndrome', treatment: 'Lifestyle modification and medication', medications: 'Semaglutide', symptoms: 'Elevated BMI, mild insulin resistance', pastSurgeries: 'None' }, supplementRecommendations: [{ name: 'Berberine', description: 'Supports healthy blood sugar metabolism' }], recommendedProducts: [], class: { dot: 'yellow', title: 'Improving' } }], labResultGroups: [], procedures: [], carePlans: [], insuranceProviders: [], encounters: [], status: 'completed' }));
route('GET', /^\/api\/v3\/patient\/health-insights\/conditions\/(?<bodyPart>[^/]+)$/, () => ok([]));
route('GET', '/api/v3/patient/health-insights/recommended-products', () => ok([]));
route('GET', '/api/v3/patient/quest-biomarkers', () => ok(mockBiomarkers));
route('GET', '/api/v3/patient/tru-diagnostic-biomarkers', () => ok({ summary: { inRange: 0, outOfRange: 0, improving: 0, description: '', insights: '', createdAt: '' }, categories: [] }));
route('GET', '/api/v3/tru-diagnostic/biological-age', () => ok({ dateOfBirth: '2000-01-01', chronologicalAge: 24, omicAge: 22, symphonyAge: 21, agingPace: 0.88, reportDate: '2024-06-01' }));

// Progress
route('GET', '/api/v1/user-progress/', () => ok(mockProgress));
route('GET', '/api/v2/user-progress-filtered/', () => ok({ data: mockProgress, total: mockProgress.length }));
route('POST', '/api/v2/create-user-progress', (p, b) => { const item = { id: Date.now(), ...b }; mockProgress.push(item); return ok(item); });
route('POST', /^\/api\/v1\/update-user-progress\/(?<id>\d+)$/, (p, b) => { const idx = mockProgress.findIndex(x => x.id === parseInt(p.id)); if (idx > -1) mockProgress[idx] = { ...mockProgress[idx], ...b }; return ok(mockProgress[idx] || b); });
route('DELETE', /^\/api\/v2\/delete-user-progress\/(?<id>\d+)$/, (p) => { const idx = mockProgress.findIndex(x => x.id === parseInt(p.id)); if (idx > -1) mockProgress.splice(idx, 1); return ok([]); });

// States & misc
route('GET', '/api/v1/states', () => ok([{ label: 'California', value: 'CA' }, { label: 'New York', value: 'NY' }, { label: 'Texas', value: 'TX' }, { label: 'Florida', value: 'FL' }, { label: 'Illinois', value: 'IL' }]));
route('GET', '/api/v3/patient/ai-settings', () => ok({ enabled: true, preferences: {} }));
route('POST', '/api/v3/patient/ai-settings', () => ok({ enabled: true }));
route('GET', '/api/v3/integration/mammoth/patient/fields', () => ok({ isMammothAuth: true, fields: {} }));
route('GET', '/api/v3/integration/mammoth/patients/my', () => ok({ id: 1, firstName: 'Muhammad Ali', lastName: 'Shah', status: 'active' }));
route('POST', '/api/v3/integration/mammoth/patient/registration', () => ok({}));
route('GET', '/api/v3/integration/quest/appointments', () => ok({ previous: [], upcoming: [] }));
route('GET', '/api/v3/integration/terra/end-user', () => ok(null));
route('GET', '/api/v3/integration/terra/user/connect-url', () => ok({ url: '' }));
route('GET', '/api/v3/integration/zendesk/token', () => ok({ token: 'mock_zendesk_token' }));
route('POST', '/api/v1/track', () => JSON.stringify({ status: 'ok' }));

// ─── SERVER ──────────────────────────────────────────────────────────────────

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CSRF-Token, X-Requested-With');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const parsedUrl = url.parse(req.url);
  const pathname = parsedUrl.pathname;

  let body = '';
  req.on('data', chunk => { body += chunk.toString(); });
  req.on('end', () => {
    let parsedBody = {};
    try { parsedBody = body ? JSON.parse(body) : {}; } catch (e) {}

    const matched = matchRoute(req.method, pathname);
    if (matched) {
      try {
        const result = matched.handler(matched.params, parsedBody);
        res.writeHead(200);
        res.end(result);
      } catch (e) {
        res.writeHead(500);
        res.end(JSON.stringify({ status: 'error', message: e.message }));
      }
    } else {
      // Catch-all: return empty success for unknown routes
      res.writeHead(200);
      res.end(JSON.stringify({ status: 'success', message: 'ok', data: [] }));
    }
  });
});

server.listen(8000, () => {
  console.log('\n✅  Kinsyn Mock Backend running at http://localhost:8000');
  console.log('    Zero dependencies — pure Node.js');
  console.log('    All endpoints active with full mock data.\n');
});
