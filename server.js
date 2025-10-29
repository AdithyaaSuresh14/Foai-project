// const express = require('express');
// const mysql = require('mysql');
// const bodyParser = require('body-parser');
// const cors = require('cors');
// const bcrypt = require('bcrypt');
// const dotenv = require('dotenv');
// const multer = require('multer');
// const fs = require('fs');
// const path = require('path');
// const pdfParse = require('pdf-parse');
// const { GoogleGenerativeAI } = require('@google/generative-ai');

// dotenv.config();

// const app = express();

// const db = mysql.createConnection({
//     host: process.env.DB_HOST,
//     user: process.env.DB_USER,
//     password: process.env.DB_PASSWORD,
//     database: process.env.DB_NAME,
// });

// db.connect((err) => {
//     if (err) {
//         console.error('Database connection failed:', err);
//         return;
//     }
//     console.log('Successfully connected to the database!');
// });

// app.use(cors());
// app.use(bodyParser.json());

// // =====================================================================================
// // NEW: File Upload Setup
// // =====================================================================================

// const upload = multer({
//     dest: 'uploads/',
//     limits: { fileSize: 10 * 1024 * 1024 },
// });

// if (!fs.existsSync('./uploads')) {
//     fs.mkdirSync('./uploads');
// }

// // =====================================================================================
// // NEW: Gemini AI Setup
// // =====================================================================================

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// // NEW: Function to process a file with AI and return THREE suggestions
// async function processFileWithAI(filePath, originalName) {
//     try {
//         const fileExtension = path.extname(originalName).toLowerCase();
        
//         const promptTemplate = (content) => `
//             Analyze the following document and suggest three different options for a filename (without extension) and three different options for a logical folder name. Provide the response as a single JSON object with two keys: "filenames" and "folders". Each key should contain an array of three string suggestions.

//             Example:
//             {"filenames": ["John_Doe_Passport", "Passport_Scan_John_Doe", "Travel_Document_Passport"], "folders": ["Travel", "Personal", "Identity Documents"]}

//             Document Content:
//             ${content}
//         `;

//         let resultText = '';

//         if (fileExtension === '.pdf') {
//             const dataBuffer = fs.readFileSync(filePath);
//             const data = await pdfParse(dataBuffer);
//             const result = await model.generateContent(promptTemplate(data.text.substring(0, 5000)));
//             resultText = result.response.text();
//         } else if (['.jpg', '.jpeg', '.png'].includes(fileExtension)) {
//             const imagePart = {
//                 inlineData: {
//                     data: Buffer.from(fs.readFileSync(filePath)).toString('base64'),
//                     mimeType: `image/${fileExtension.substring(1)}`
//                 }
//             };
//             const result = await model.generateContent([promptTemplate(''), imagePart]);
//             resultText = result.response.text();
//         } else {
//             return { error: 'Unsupported file type.' };
//         }
        
//         // Clean up and parse the response to get the JSON object
//         const jsonResponse = resultText.replace(/```json|```/g, '').trim();
//         const suggestions = JSON.parse(jsonResponse);

//         return suggestions;

//     } catch (error) {
//         console.error('AI processing error:', error);
//         return { error: 'AI processing failed.' };
//     }
// }

// // =====================================================================================
// // ROUTES
// // =====================================================================================

// // Signup Route (remains unchanged)
// app.post('/signup', (req, res) => {
//     const { name, email, password } = req.body;
//     if (!name || !email || !password) {
//         return res.status(400).json({ message: 'All fields are required.' });
//     }
//     const checkUserSql = 'SELECT * FROM users WHERE email = ?';
//     db.query(checkUserSql, [email], async (err, result) => {
//         if (err) {
//             return res.status(500).json({ message: 'Database error.', error: err });
//         }
//         if (result.length > 0) {
//             return res.status(409).json({ message: 'An account with this email already exists.' });
//         }
//         try {
//             const hashedPassword = await bcrypt.hash(password, 10);
//             const insertUserSql = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
//             db.query(insertUserSql, [name, email, hashedPassword], (err, result) => {
//                 if (err) {
//                     return res.status(500).json({ message: 'User registration failed.', error: err });
//                 }
//                 res.status(201).json({
//                     message: 'User registered successfully!',
//                     user: { name, email }
//                 });
//             });
//         } catch (error) {
//             res.status(500).json({ message: 'Password hashing failed.', error: error });
//         }
//     });
// });

// // Login Route (remains unchanged)
// app.post('/login', (req, res) => {
//     const { email, password } = req.body;
//     if (!email || !password) {
//         return res.status(400).json({ message: 'All fields are required.' });
//     }
//     const findUserSql = 'SELECT * FROM users WHERE email = ?';
//     db.query(findUserSql, [email], async (err, result) => {
//         if (err) {
//             return res.status(500).json({ message: 'Database error.', error: err });
//         }
//         if (result.length === 0) {
//             return res.status(401).json({ message: 'Invalid email or password.' });
//         }
//         const user = result[0];
//         const isMatch = await bcrypt.compare(password, user.password);
//         if (isMatch) {
//             res.status(200).json({
//                 message: 'Login successful!',
//                 user: { name: user.name, email: user.email, id: user.id }
//             });
//         } else {
//             res.status(401).json({ message: 'Invalid email or password.' });
//         }
//     });
// });

// // NEW: Upload Route with AI Processing
// app.post('/upload', upload.single('file'), async (req, res) => {
//     if (!req.file) {
//         return res.status(400).json({ message: 'No file uploaded.' });
//     }
//     try {
//         const aiSuggestions = await processFileWithAI(req.file.path, req.file.originalname);
        
//         if (aiSuggestions.error) {
//             fs.unlinkSync(req.file.path);
//             return res.status(500).json({ message: aiSuggestions.error });
//         }
        
//         res.status(200).json({
//             message: 'File uploaded and processed successfully!',
//             file: {
//                 originalName: req.file.originalname,
//                 filePath: req.file.path,
//                 size: req.file.size,
//                 suggestions: aiSuggestions,
//             },
//         });
//     } catch (error) {
//         console.error('Upload processing failed:', error);
//         fs.unlinkSync(req.file.path);
//         res.status(500).json({ message: 'File processing failed.', error });
//     }
// });

// // NEW: Route to Save Finalized Documents to Database
// app.post('/documents/save', (req, res) => {
//     const { userId, originalName, aiFilename, aiFolder, filePath } = req.body;

//     if (!userId || !originalName || !filePath || !aiFilename || !aiFolder) {
//         return res.status(400).json({ message: 'Missing required document fields.' });
//     }

//     const insertSql = 'INSERT INTO documents (userId, originalName, aiFilename, aiFolder, filePath) VALUES (?, ?, ?, ?, ?)';
//     const values = [userId, originalName, aiFilename, aiFolder, filePath];

//     db.query(insertSql, values, (err, result) => {
//         if (err) {
//             console.error('Database save failed:', err);
//             return res.status(500).json({ message: 'Failed to save document.', error: err });
//         }
//         res.status(201).json({ message: 'Document saved successfully!', documentId: result.insertId });
//     });
// });

// // NEW: Route to get a user's documents for the dashboard
// app.get('/documents/:userId', (req, res) => {
//     const { userId } = req.params;
//     const sql = 'SELECT * FROM documents WHERE userId = ? ORDER BY createdAt DESC';
//     db.query(sql, [userId], (err, result) => {
//         if (err) {
//             console.error('Error fetching documents:', err);
//             return res.status(500).json({ message: 'Failed to fetch documents.', error: err });
//         }
//         res.status(200).json(result);
//     });
// });


// // Server listen
// const port = process.env.PORT || 5000;
// app.listen(port, () => {
//     console.log(`Server is running on port ${port}`);
// });


// ================================================================
// server.js — Gemini 1.5 Pro + File Upload + MySQL Integration
// ================================================================

// require('dotenv').config();
// const express = require('express');
// const mysql = require('mysql');
// const bodyParser = require('body-parser');
// const cors = require('cors');
// const bcrypt = require('bcrypt');
// const multer = require('multer');
// const fs = require('fs');
// const path = require('path');
// const pdfParse = require('pdf-parse');
// const { GoogleGenerativeAI } = require('@google/generative-ai');

// const app = express();
// const SALT_ROUNDS = 10;

// // DB setup
// const db = mysql.createConnection({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
// });
// db.connect((err) => {
//   if (err) {
//     console.error('❌ Database connection failed:', err);
//     process.exit(1);
//   }
//   console.log('✅ Successfully connected to the database!');
// });

// app.use(cors());
// app.use(bodyParser.json());

// // File upload setup
// const UPLOADS_DIR = path.join(__dirname, 'uploads');
// if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);
// const upload = multer({ dest: UPLOADS_DIR, limits: { fileSize: 10 * 1024 * 1024 } });

// // Gemini (Generative AI) setup
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// // **IMPORTANT** — set this to a valid model name from ListModels (without “models/” prefix or with, depending on SDK)
// const MODEL_NAME = process.env.GEMINI_MODEL || 'models/gemini-1.5-flash'; 
// const model = genAI.getGenerativeModel({ model: MODEL_NAME });

// // Extract text helper
// async function extractTextFromFile(filePath, mimeType) {
//   try {
//     if (mimeType.includes('pdf')) {
//       const buffer = fs.readFileSync(filePath);
//       const parsed = await pdfParse(buffer);
//       return parsed.text;
//     } else if (mimeType.includes('text') || mimeType.includes('plain')) {
//       return fs.readFileSync(filePath, 'utf8');
//     }
//     return null;
//   } catch (e) {
//     console.error('❌ Text extraction error:', e);
//     throw new Error(`Failed to extract text: ${e.message}`);
//   }
// }

// // AI processing
// async function processFileWithAI(filePath, originalName, mimeType) {
//   try {
//     const basePrompt = `
//       Analyze this document and output JSON with:
//       - 3 filename suggestions (no file extension)
//       - 3 folder/category suggestions
//       - The main keyword/topic
//       - The most relevant due date (YYYY-MM-DD) or null
//       Return **only valid JSON**, no explanations or markdown.
//     `;

//     let contents = [];
//     if (mimeType.includes('image')) {
//       const fileData = fs.readFileSync(filePath);
//       contents = [
//         {
//           role: 'user',
//           parts: [
//             {
//               inlineData: {
//                 data: fileData.toString('base64'),
//                 mimeType: mimeType,
//               },
//             },
//             { text: basePrompt },
//           ],
//         },
//       ];
//     } else {
//       const txt = await extractTextFromFile(filePath, mimeType);
//       if (!txt) return { error: 'Unsupported file type or empty content.' };
//       const safeText = txt.substring(0, 10000);
//       contents = [
//         {
//           role: 'user',
//           parts: [
//             { text: `${basePrompt}\n\nDocument content:\n${safeText}` },
//           ],
//         },
//       ];
//     }

//     const generationConfig = {
//       temperature: 0.3,
//       maxOutputTokens: 2048,
//       responseMimeType: 'application/json',
//     };

//     const result = await model.generateContent({
//       contents,
//       generationConfig,
//     });

//     const raw = result.response.text();
//     console.log('🔍 Raw response from Gemini:', raw);

//     const cleaned = raw.replace(/```json|```/g, '').trim();
//     const suggestions = JSON.parse(cleaned);
//     return suggestions;
//   } catch (error) {
//     console.error('❌ AI processing error:', error);
//     return { error: `AI processing failed: ${error.message}` };
//   }
// }

// // Routes (signup, login etc.) — same as before
// app.post('/signup', async (req, res) => {
//   const { name, email, password } = req.body;
//   if (!name || !email || !password) {
//     return res.status(400).json({ message: 'All fields required.' });
//   }
//   const checkSql = 'SELECT email FROM users WHERE email = ?';
//   db.query(checkSql, [email], async (err, results) => {
//     if (err) return res.status(500).json({ message: 'Server error.' });
//     if (results.length > 0) return res.status(409).json({ message: 'User exists.' });

//     const hashed = await bcrypt.hash(password, SALT_ROUNDS);
//     const insertSql = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
//     db.query(insertSql, [name, email, hashed], (err2, result) => {
//       if (err2) return res.status(500).json({ message: 'Failed to create user.' });
//       res.status(201).json({ message: 'Account created.', user: { id: result.insertId, name } });
//     });
//   });
// });

// app.post('/login', (req, res) => {
//   const { email, password } = req.body;
//   if (!email || !password) return res.status(400).json({ message: 'Email/password required.' });

//   const sql = 'SELECT * FROM users WHERE email = ?';
//   db.query(sql, [email], async (err, results) => {
//     if (err) return res.status(500).json({ message: 'Login error.' });
//     if (results.length === 0) return res.status(401).json({ message: 'Invalid credentials.' });

//     const user = results[0];
//     const match = await bcrypt.compare(password, user.password);
//     if (match) {
//       res.status(200).json({ message: 'Login ok.', user: { id: user.id, name: user.name } });
//     } else {
//       res.status(401).json({ message: 'Invalid credentials.' });
//     }
//   });
// });

// // Upload + AI route
// app.post('/upload', upload.single('file'), async (req, res) => {
//   if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });
//   const { path: filePath, originalname, mimetype } = req.file;

//   try {
//     const suggestions = await processFileWithAI(filePath, originalname, mimetype);
//     if (suggestions.error) {
//       if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
//       return res.status(500).json({ message: suggestions.error });
//     }
//     res.json({
//       message: 'Processed successfully',
//       file: { originalName: originalname, filePath, suggestions },
//     });
//   } catch (e) {
//     console.error('❌ Upload route error:', e);
//     if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
//     res.status(500).json({ message: `Upload failed: ${e.message}` });
//   }
// });

// // Save, fetch documents routes — same as before
// app.post('/documents/save', (req, res) => {
//   const { userId, originalName, aiFilename, aiFolder, filePath, dueDate, keyword } = req.body;
//   if (!(userId && originalName && aiFilename && aiFolder && filePath && keyword)) {
//     return res.status(400).json({ message: 'Missing required fields.' });
//   }
//   const sql = `
//     INSERT INTO documents (userId, originalName, aiFilename, aiFolder, filePath, dueDate, keyword)
//     VALUES (?, ?, ?, ?, ?, ?, ?)
//   `;
//   db.query(sql, [userId, originalName, aiFilename, aiFolder, filePath, dueDate, keyword], (err, result) => {
//     if (err) {
//       console.error('❌ Save document error:', err);
//       return res.status(500).json({ message: 'Failed to save document.' });
//     }
//     res.status(201).json({ message: 'Saved successfully', documentId: result.insertId });
//   });
// });

// app.get('/documents/:userId', (req, res) => {
//   const { userId } = req.params;
//   const sql = 'SELECT * FROM documents WHERE userId = ? ORDER BY createdAt DESC';
//   db.query(sql, [userId], (err, rows) => {
//     if (err) {
//       console.error('❌ Fetch documents error:', err);
//       return res.status(500).json({ message: 'Failed to fetch.' });
//     }
//     res.json(rows);
//   });
// });

// // Start server
// const port = process.env.PORT || 5000;
// app.listen(port, () => console.log(`🚀 Server running on port ${port}`));



// server.js

// server.js
//workkkinggggggggggg

// // server.js

// const express = require('express');
// const mysql = require('mysql');
// const bodyParser = require('body-parser');
// const cors = require('cors');
// const bcrypt = require('bcrypt');
// const multer = require('multer');
// const fs = require('fs');
// const path = require('path');
// const pdfParse = require('pdf-parse');
// require('dotenv').config();
// const crypto = require('crypto');

// const app = express();
// const SALT_ROUNDS = 10;
// const UPLOADS_DIR = path.join(__dirname, 'uploads');

// let classifierPipeline = null;
// (async function initializeModel() {
//     try {
//         const { pipeline } = await import('@xenova/transformers');
//         classifierPipeline = await pipeline('zero-shot-classification', 'Xenova/distilbert-base-uncased-mnli');
//         console.log('🧠 Local AI Model Loaded.');
//     } catch (e) {
//         console.error('❌ Failed to load local AI model.', e.message);
//     }
// })();

// const db = mysql.createConnection({
//     host: process.env.DB_HOST,
//     user: process.env.DB_USER,
//     password: process.env.DB_PASSWORD,
//     database: process.env.DB_NAME,
// });
// db.connect((err) => {
//     if (err) { console.error('❌ Database connection failed:', err); return; }
//     console.log('✅ Successfully connected to the database!');
// });

// app.use(cors());
// app.use(bodyParser.json());
// app.use('/uploads', express.static(UPLOADS_DIR));

// if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);

// const storage = multer.diskStorage({
//     destination: (req, file, cb) => cb(null, UPLOADS_DIR),
//     filename: (req, file, cb) => {
//         const randomName = crypto.randomBytes(16).toString('hex');
//         cb(null, randomName + path.extname(file.originalname));
//     }
// });
// const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });


// // ------------------------------------------------------------
// // 🔹 UTILITIES
// // ------------------------------------------------------------
// const extractTextFromFile = async (filePath, mimeType) => {
//     try {
//         if (mimeType.includes('pdf')) {
//             const data = await pdfParse(fs.readFileSync(filePath));
//             return data.text.substring(0, 20000);
//         } else if (mimeType.includes('text')) {
//             return fs.readFileSync(filePath, 'utf8').substring(0, 20000);
//         }
//         return '';
//     } catch (e) {
//         console.error('❌ Text extraction failed:', e);
//         return '';
//     }
// };

// const extractDueDate = (text) => {
//     const match = text.toLowerCase().match(/(due|deadline|payment|issue|dated)\s*[:\s]*(\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/i);
//     if (match) {
//         try {
//             const d = new Date(match[2]);
//             if (!isNaN(d)) return d.toISOString().split('T')[0];
//         } catch {}
//     }
//     return null;
// };

// // ------------------------------------------------------------
// // 🔹 CATEGORY + SUGGESTION ENGINE (improved)
// // ------------------------------------------------------------
// function determineHeuristicCategory(text, originalName) {
//     const c = (text + ' ' + originalName).toLowerCase();
//     if (/(marksheet|degree|diploma|transcript|certificate|university|school|academic)/i.test(c)) return 'Education';
//     if (/(aadhar|aadhaar|pan|passport|voter id|driving license|government id)/i.test(c)) return 'ID Document';
//     if (/(invoice|receipt|bill|statement|tax|bank|credit card)/i.test(c)) {
//         if (/(utility|electricity|water|gas|telephone)/i.test(c)) return 'Utility Bill';
//         if (/(tax|gst|tds)/i.test(c)) return 'Tax Document';
//         if (/(bank|credit card|statement)/i.test(c)) return 'Bank Statement';
//         return 'Invoice/Receipt';
//     }
//     if (/(contract|agreement|lease|employment|offer letter)/i.test(c)) return 'Contract';
//     if (/(resume|cv|curriculum vitae)/i.test(c)) return 'Resume';
//     if (/(note|memo|draft|notes)/i.test(c)) return 'Notes/Drafts';
//     return null;
// }

// async function generateModelSuggestions(textContent, originalName) {
//     let aiCategory = determineHeuristicCategory(textContent, originalName);
//     const processed = textContent.replace(/[\n\t]/g, ' ').replace(/\s\s+/g, ' ');

//     // fallback to local model
//     if (!aiCategory && classifierPipeline && processed.length > 30) {
//         const labels = ['Invoice', 'Contract', 'Resume', 'Tax Document', 'Bank Statement', 'ID Document', 'Education', 'Utility Bill', 'Report', 'Notes'];
//         try {
//             const result = await classifierPipeline(processed, labels);
//             if (result.scores[0] > 0.60) aiCategory = result.labels[0];
//         } catch (err) {
//             console.error('Local model error:', err.message);
//         }
//     }
//     if (!aiCategory) aiCategory = 'Uncategorized';

//     const base = path.parse(originalName).name.replace(/[_\-.]/g, ' ').trim();
//     const keyword = base || 'Document';
//     const safeKey = keyword.replace(/\s+/g, '_');
//     const year = new Date().getFullYear();

//     const filenames = [
//         `${safeKey}_${aiCategory}`,
//         `${aiCategory}_${year}_${safeKey}`,
//         keyword
//     ];
//     const folders = [
//         aiCategory,
//         (aiCategory.match(/Invoice|Bill|Tax|Statement/)) ? 'Financials' : 'General',
//         `${year}_Documents`
//     ];

//     return {
//         filenames: [...new Set(filenames)],
//         folders: [...new Set(folders)],
//         aiCategory,
//         keyword,
//         dueDate: extractDueDate(textContent),
//     };
// }


// // ------------------------------------------------------------
// // 🔹 AUTH ROUTES
// // ------------------------------------------------------------
// app.post('/signup', async (req, res) => {
//     const { name, email, password } = req.body;
//     if (!name || !email || !password) return res.status(400).json({ message: 'All fields required.' });

//     db.query('SELECT email FROM users WHERE email=?', [email], async (err, results) => {
//         if (err) return res.status(500).json({ message: 'Server error.' });
//         if (results.length) return res.status(409).json({ message: 'User exists.' });

//         const hashed = await bcrypt.hash(password, SALT_ROUNDS);
//         db.query('INSERT INTO users (name,email,password) VALUES (?,?,?)', [name, email, hashed], (err2, r) => {
//             if (err2) return res.status(500).json({ message: 'Insert error.' });
//             res.status(201).json({ message: 'Account created!', user: { id: r.insertId, name } });
//         });
//     });
// });

// app.post('/login', (req, res) => {
//     const { email, password } = req.body;
//     if (!email || !password) return res.status(400).json({ message: 'Email/password required.' });

//     db.query('SELECT * FROM users WHERE email=?', [email], async (err, results) => {
//         if (err) return res.status(500).json({ message: 'Login error.' });
//         if (!results.length) return res.status(401).json({ message: 'Invalid credentials.' });
//         const user = results[0];
//         const match = await bcrypt.compare(password, user.password);
//         if (!match) return res.status(401).json({ message: 'Invalid credentials.' });
//         res.json({ message: 'Login success', user: { id: user.id, name: user.name } });
//     });
// });


// // ------------------------------------------------------------
// // 🔹 FILE UPLOAD + PROCESS
// // ------------------------------------------------------------
// app.post('/upload', upload.single('file'), async (req, res) => {
//     if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });
//     const { path: filePath, filename, originalname, mimetype } = req.file;

//     try {
//         const textContent = await extractTextFromFile(filePath, mimetype);
//         const suggestions = await generateModelSuggestions(textContent, originalname);

//         const relativePath = path.join('uploads', filename).replace(/\\/g, '/');

//         // ✅ include extracted text so we can show it later
//         res.status(200).json({
//             message: 'File processed!',
//             file: {
//                 originalName: originalname,
//                 filePath: relativePath,
//                 suggestions,
//                 documentContent: textContent.substring(0, 10000) // safe preview
//             }
//         });
//     } catch (err) {
//         console.error('Upload failed:', err);
//         if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
//         res.status(500).json({ message: 'Processing failed.' });
//     }
// });


// // ------------------------------------------------------------
// // 🔹 SAVE DOCUMENT METADATA
// // ------------------------------------------------------------
// app.post('/documents/save', (req, res) => {
//     const { userId, originalName, filePath, aiFilename, aiFolder, dueDate, keyword, aiCategory, documentContent } = req.body;

//     if (!userId || !originalName || !filePath || !aiFilename || !aiFolder || !aiCategory)
//         return res.status(400).json({ message: 'Missing required fields.' });

//     const sql = `INSERT INTO documents 
//         (userId, originalName, aiFilename, aiFolder, filePath, dueDate, keyword, aiCategory, documentContent)
//         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
//     const vals = [userId, originalName, aiFilename, aiFolder, filePath, dueDate || null, keyword || 'N/A', aiCategory, documentContent || null];

//     db.query(sql, vals, (err, result) => {
//         if (err) {
//             console.error('DB save error:', err);
//             return res.status(500).json({ message: 'Failed to save.' });
//         }
//         res.status(201).json({ message: 'Document saved.' });
//     });
// });


// // ------------------------------------------------------------
// // 🔹 FETCH + VIEW DOCUMENTS
// // ------------------------------------------------------------
// app.get('/documents/:userId', (req, res) => {
//     const { userId } = req.params;
//     db.query('SELECT * FROM documents WHERE userId=? ORDER BY createdAt DESC', [userId], (err, rows) => {
//         if (err) return res.status(500).json({ message: 'Fetch failed.' });
//         res.json(rows);
//     });
// });

// // Single document content endpoint (for viewer)
// app.get('/documents/view/:id', (req, res) => {
//     const { id } = req.params;
//     db.query('SELECT documentContent, aiCategory, aiFilename, originalName FROM documents WHERE id=?', [id], (err, rows) => {
//         if (err) return res.status(500).json({ message: 'View failed.' });
//         if (!rows.length) return res.status(404).json({ message: 'Not found.' });
//         res.json(rows[0]);
//     });
// });


// // ------------------------------------------------------------
// // 🔹 SEARCH + DELETE
// // ------------------------------------------------------------
// app.get('/search/:userId/:query', (req, res) => {
//     const { userId, query } = req.params;
//     db.query('SELECT * FROM documents WHERE userId=?', [userId], (err, docs) => {
//         if (err) return res.status(500).json({ message: 'Search failed.' });
//         const q = query.toLowerCase();
//         const matched = docs.filter(d =>
//             (d.aiFilename || '').toLowerCase().includes(q) ||
//             (d.aiCategory || '').toLowerCase().includes(q) ||
//             (d.keyword || '').toLowerCase().includes(q) ||
//             (d.originalName || '').toLowerCase().includes(q)
//         );
//         res.json(matched);
//     });
// });

// app.delete('/documents/:id', (req, res) => {
//     const { id } = req.params;
//     db.query('SELECT filePath FROM documents WHERE id=?', [id], (err, rows) => {
//         if (err) return res.status(500).json({ message: 'DB error.' });
//         if (rows.length && fs.existsSync(path.join(__dirname, rows[0].filePath)))
//             fs.unlinkSync(path.join(__dirname, rows[0].filePath));
//         db.query('DELETE FROM documents WHERE id=?', [id], (err2) => {
//             if (err2) return res.status(500).json({ message: 'Delete failed.' });
//             res.json({ message: 'Deleted.' });
//         });
//     });
// });


// // ------------------------------------------------------------
// const port = process.env.PORT || 5000;
// app.listen(port, () => console.log(`🚀 Server running on port ${port}`));



// server.js

// server.js

// server.js

const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
require('dotenv').config();
const crypto = require('crypto');

const app = express();
const SALT_ROUNDS = 10;
const UPLOADS_DIR = path.join(__dirname, 'uploads');

let classifierPipeline = null;
(async function initializeModel() {
    try {
        const { pipeline } = await import('@xenova/transformers');
        classifierPipeline = await pipeline('zero-shot-classification', 'Xenova/distilbert-base-uncased-mnli');
        console.log('🧠 Local AI Model Loaded.');
    } catch (e) {
        console.error('❌ Failed to load local AI model.', e.message);
    }
})();

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});
db.connect((err) => {
    if (err) { console.error('❌ Database connection failed:', err); return; }
    console.log('✅ Successfully connected to the database!');
});

app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(UPLOADS_DIR));

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => {
        const randomName = crypto.randomBytes(16).toString('hex');
        cb(null, randomName + path.extname(file.originalname));
    }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });


// ------------------------------------------------------------
// 🔹 UTILITIES
// ------------------------------------------------------------
const extractTextFromFile = async (filePath, mimeType) => {
    try {
        if (mimeType.includes('pdf')) {
            const data = await pdfParse(fs.readFileSync(filePath));
            return data.text.substring(0, 20000);
        } else if (mimeType.includes('text')) {
            return fs.readFileSync(filePath, 'utf8').substring(0, 20000);
        }
        return '';
    } catch (e) {
        console.error('❌ Text extraction failed:', e);
        return '';
    }
};

const extractDueDate = (text) => {
    const match = text.toLowerCase().match(/(due|deadline|payment|issue|dated)\s*[:\s]*(\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/i);
    if (match) {
        try {
            const d = new Date(match[2]);
            if (!isNaN(d)) return d.toISOString().split('T')[0];
        } catch {}
    }
    return null;
};

// ------------------------------------------------------------
// 🔹 CATEGORY + SUGGESTION ENGINE (improved)
// ------------------------------------------------------------
function determineHeuristicCategory(text, originalName) {
    const c = (text + ' ' + originalName).toLowerCase();
    if (/(marksheet|degree|diploma|transcript|certificate|university|school|academic)/i.test(c)) return 'Education';
    if (/(aadhar|aadhaar|pan|passport|voter id|driving license|government id)/i.test(c)) return 'ID Document';
    if (/(invoice|receipt|bill|statement|tax|bank|credit card)/i.test(c)) {
        if (/(utility|electricity|water|gas|telephone)/i.test(c)) return 'Utility Bill';
        if (/(tax|gst|tds)/i.test(c)) return 'Tax Document';
        if (/(bank|credit card|statement)/i.test(c)) return 'Bank Statement';
        return 'Invoice/Receipt';
    }
    if (/(contract|agreement|lease|employment|offer letter)/i.test(c)) return 'Contract';
    if (/(resume|cv|curriculum vitae)/i.test(c)) return 'Resume';
    if (/(note|memo|draft|notes)/i.test(c)) return 'Notes/Drafts';
    return null;
}

async function generateModelSuggestions(textContent, originalName) {
    let aiCategory = determineHeuristicCategory(textContent, originalName);
    const processed = textContent.replace(/[\n\t]/g, ' ').replace(/\s\s+/g, ' ');

    // fallback to local model
    if (!aiCategory && classifierPipeline && processed.length > 30) {
        const labels = ['Invoice', 'Contract', 'Resume', 'Tax Document', 'Bank Statement', 'ID Document', 'Education', 'Utility Bill', 'Report', 'Notes'];
        try {
            const result = await classifierPipeline(processed, labels);
            if (result.scores[0] > 0.60) aiCategory = result.labels[0];
        } catch (err) {
            console.error('Local model error:', err.message);
        }
    }
    if (!aiCategory) aiCategory = 'Uncategorized';

    const base = path.parse(originalName).name.replace(/[_\-.]/g, ' ').trim();
    const keyword = base || 'Document';
    const safeKey = keyword.replace(/\s+/g, '_');
    const year = new Date().getFullYear();

    const filenames = [
        `${safeKey}_${aiCategory}`,
        `${aiCategory}_${year}_${safeKey}`,
        keyword
    ];
    const folders = [
        aiCategory,
        (aiCategory.match(/Invoice|Bill|Tax|Statement/)) ? 'Financials' : 'General',
        `${year}_Documents`
    ];

    return {
        filenames: [...new Set(filenames)],
        folders: [...new Set(folders)],
        aiCategory,
        keyword,
        dueDate: extractDueDate(textContent),
    };
}


// ------------------------------------------------------------
// 🔹 AUTH ROUTES
// ------------------------------------------------------------
app.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required.' });

    db.query('SELECT email FROM users WHERE email=?', [email], async (err, results) => {
        if (err) return res.status(500).json({ message: 'Server error.' });
        if (results.length) return res.status(409).json({ message: 'User exists.' });

        const hashed = await bcrypt.hash(password, SALT_ROUNDS);
        db.query('INSERT INTO users (name,email,password) VALUES (?,?,?)', [name, email, hashed], (err2, r) => {
            if (err2) return res.status(500).json({ message: 'Insert error.' });
            res.status(201).json({ message: 'Account created!', user: { id: r.insertId, name } });
        });
    });
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email/password required.' });

    db.query('SELECT * FROM users WHERE email=?', [email], async (err, results) => {
        if (err) return res.status(500).json({ message: 'Login error.' });
        if (!results.length) return res.status(401).json({ message: 'Invalid credentials.' });
        const user = results[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: 'Invalid credentials.' });
        res.json({ message: 'Login success', user: { id: user.id, name: user.name } });
    });
});


// ------------------------------------------------------------
// 🔹 FILE UPLOAD + PROCESS
// ------------------------------------------------------------
app.post('/upload', upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });
    const { path: filePath, filename, originalname, mimetype } = req.file;

    try {
        const textContent = await extractTextFromFile(filePath, mimetype);
        const suggestions = await generateModelSuggestions(textContent, originalname);

        const relativePath = path.join('uploads', filename).replace(/\\/g, '/');

        // ✅ include extracted text so we can show it later
        res.status(200).json({
            message: 'File processed!',
            file: {
                originalName: originalname,
                filePath: relativePath,
                suggestions,
                documentContent: textContent.substring(0, 10000) // safe preview
            }
        });
    } catch (err) {
        console.error('Upload failed:', err);
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).json({ message: 'Processing failed.' });
    }
});


// ------------------------------------------------------------
// 🔹 SAVE DOCUMENT METADATA
// ------------------------------------------------------------
app.post('/documents/save', (req, res) => {
    const { userId, originalName, filePath, aiFilename, aiFolder, dueDate, keyword, aiCategory, documentContent } = req.body;

    if (!userId || !originalName || !filePath || !aiFilename || !aiFolder || !aiCategory)
        return res.status(400).json({ message: 'Missing required fields.' });

    const sql = `INSERT INTO documents 
        (userId, originalName, aiFilename, aiFolder, filePath, dueDate, keyword, aiCategory, documentContent)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const vals = [userId, originalName, aiFilename, aiFolder, filePath, dueDate || null, keyword || 'N/A', aiCategory, documentContent || null];

    db.query(sql, vals, (err, result) => {
        if (err) {
            console.error('DB save error:', err);
            return res.status(500).json({ message: 'Failed to save.' });
        }
        res.status(201).json({ message: 'Document saved.' });
    });
});


// ------------------------------------------------------------
// 🔹 FETCH + VIEW DOCUMENTS
// ------------------------------------------------------------
app.get('/documents/:userId', (req, res) => {
    const { userId } = req.params;
    db.query('SELECT * FROM documents WHERE userId=? ORDER BY createdAt DESC', [userId], (err, rows) => {
        if (err) return res.status(500).json({ message: 'Fetch failed.' });
        res.json(rows);
    });
});

// Single document content endpoint (for viewer)
app.get('/documents/view/:id', (req, res) => {
    const { id } = req.params;
    db.query('SELECT documentContent, aiCategory, aiFilename, originalName FROM documents WHERE id=?', [id], (err, rows) => {
        if (err) return res.status(500).json({ message: 'View failed.' });
        if (!rows.length) return res.status(404).json({ message: 'Not found.' });
        res.json(rows[0]);
    });
});


// ------------------------------------------------------------
// 🔹 SEARCH + DELETE
// ------------------------------------------------------------
// ✅ NEW: EFFICIENT DATABASE-POWERED SEARCH
app.get('/search/:userId/:query', (req, res) => {
    const { userId, query } = req.params;
    const searchTerm = `%${query}%`; // Prepare search term for SQL LIKE

    const sql = `
        SELECT * FROM documents 
        WHERE userId = ? AND (
            aiFilename LIKE ? OR
            originalName LIKE ? OR
            aiCategory LIKE ? OR
            keyword LIKE ? OR
            documentContent LIKE ?  -- Search within the document's text
        )
        ORDER BY createdAt DESC`;

    const values = [userId, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm];

    db.query(sql, values, (err, results) => {
        if (err) {
            console.error('Database search error:', err);
            return res.status(500).json({ message: 'Search failed.' });
        }
        res.json(results);
    });
});

// ✅ THIS ENDPOINT REMAINS THE SAME - IT DELETES THE FILE AND DATABASE ENTRY
app.delete('/documents/:id', (req, res) => {
    const { id } = req.params;
    db.query('SELECT filePath FROM documents WHERE id=?', [id], (err, rows) => {
        if (err) return res.status(500).json({ message: 'DB error.' });
        if (rows.length && fs.existsSync(path.join(__dirname, rows[0].filePath)))
            fs.unlinkSync(path.join(__dirname, rows[0].filePath));
        db.query('DELETE FROM documents WHERE id=?', [id], (err2) => {
            if (err2) return res.status(500).json({ message: 'Delete failed.' });
            res.json({ message: 'Deleted.' });
        });
    });
});


// ------------------------------------------------------------
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`🚀 Server running on port ${port}`));