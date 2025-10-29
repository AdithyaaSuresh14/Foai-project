// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { FaFileAlt, FaBrain, FaCheckCircle, FaTimesCircle, FaUpload, FaSearch, FaFilter, FaSortAlphaDown, FaList, FaTh } from 'react-icons/fa';
// import './Dashboard.css';
// import './Upload.css';

// // Updated initial state for file objects
// const initialFileState = {
//     id: null,
//     file: null,
//     originalName: '',
//     filePath: '',
//     progress: 0,
//     status: 'pending', // pending, uploading, complete, error
//     suggestions: { filenames: [], folders: [] },
//     finalFilename: '',
//     finalFolder: '',
//     isCustomFilename: false,
//     isCustomFolder: false,
// };

// const Upload = () => {
//     const navigate = useNavigate();
//     const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//     const [userName, setUserName] = useState('User');
//     const [userId, setUserId] = useState(null);
//     const [activeNav, setActiveNav] = useState('Upload');
//     const [isDragging, setIsDragging] = useState(false);
//     const [files, setFiles] = useState([]);

//     useEffect(() => {
//         const nameFromStorage = localStorage.getItem('userName');
//         const idFromStorage = localStorage.getItem('userId');
//         if (nameFromStorage && idFromStorage) {
//             setUserName(nameFromStorage);
//             setUserId(idFromStorage);
//         }
//     }, []);

//     const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);

//     const handleLogout = () => {
//         localStorage.removeItem('userName');
//         localStorage.removeItem('userId');
//         navigate('/');
//     };

//     const handleNavClick = (navName, path) => {
//         setActiveNav(navName);
//         navigate(path);
//     };

//     const handleDragEnter = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         setIsDragging(true);
//     };

//     const handleDragLeave = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         setIsDragging(false);
//     };

//     const handleDragOver = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//     };

//     const handleDrop = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         setIsDragging(false);
//         const droppedFiles = Array.from(e.dataTransfer.files);
//         uploadFiles(droppedFiles);
//     };

//     const handleFileSelect = (e) => {
//         const selectedFiles = Array.from(e.target.files);
//         uploadFiles(selectedFiles);
//     };

//     const uploadFiles = (newFiles) => {
//         newFiles.forEach(file => {
//             const fileItem = {
//                 ...initialFileState,
//                 id: file.name + Date.now(),
//                 file: file,
//                 originalName: file.name,
//                 status: 'uploading'
//             };
//             setFiles(prevFiles => [...prevFiles, fileItem]);
//             sendFileToBackend(fileItem);
//         });
//     };

//     const sendFileToBackend = async (fileItem) => {
//         const formData = new FormData();
//         formData.append('file', fileItem.file);

//         try {
//             const response = await fetch('http://localhost:5000/upload', {
//                 method: 'POST',
//                 body: formData,
//             });

//             if (!response.ok) {
//                 throw new Error('File upload failed.');
//             }

//             const data = await response.json();

//             if (data.file && data.file.suggestions) {
//                 // Update the file item with AI suggestions and change status
//                 const suggestions = data.file.suggestions;
//                 setFiles(prevFiles => prevFiles.map(f =>
//                     f.id === fileItem.id
//                         ? {
//                             ...f,
//                             status: 'complete',
//                             suggestions: suggestions,
//                             filePath: data.file.filePath,
//                             // Set initial final values from the first suggestion
//                             finalFilename: suggestions.filenames[0] || f.originalName.split('.')[0],
//                             finalFolder: suggestions.folders[0] || 'Uncategorized',
//                         }
//                         : f
//                 ));
//             }
//         } catch (error) {
//             console.error('Upload Error:', error);
//             setFiles(prevFiles => prevFiles.map(f =>
//                 f.id === fileItem.id ? { ...f, status: 'error' } : f
//             ));
//         }
//     };

//     // NEW: Handle changes from both dropdowns and custom text inputs
//     const handleInputChange = (id, field, value) => {
//         setFiles(prevFiles => prevFiles.map(f => {
//             if (f.id === id) {
//                 if (field === 'finalFilename') {
//                     const isCustom = f.suggestions.filenames.includes(value) ? false : (value !== 'Other');
//                     return { ...f, finalFilename: value, isCustomFilename: isCustom };
//                 } else if (field === 'finalFolder') {
//                     const isCustom = f.suggestions.folders.includes(value) ? false : (value !== 'Other');
//                     return { ...f, finalFolder: value, isCustomFolder: isCustom };
//                 }
//             }
//             return f;
//         }));
//     };

//     const handleSaveAll = async () => {
//         if (!userId) {
//             alert('User not logged in.');
//             return;
//         }

//         const documentsToSave = files.filter(f => f.status === 'complete');
//         if (documentsToSave.length === 0) {
//             alert('No files to save.');
//             return;
//         }

//         try {
//             const savePromises = documentsToSave.map(fileItem =>
//                 fetch('http://localhost:5000/documents/save', {
//                     method: 'POST',
//                     headers: { 'Content-Type': 'application/json' },
//                     body: JSON.stringify({
//                         userId: userId,
//                         originalName: fileItem.originalName,
//                         filePath: fileItem.filePath,
//                         aiFilename: fileItem.finalFilename,
//                         aiFolder: fileItem.finalFolder,
//                     })
//                 })
//             );

//             const responses = await Promise.all(savePromises);
//             const allSucceeded = responses.every(res => res.ok);

//             if (allSucceeded) {
//                 alert('All documents saved successfully!');
//                 setFiles([]);
//                 navigate('/dashboard');
//             } else {
//                 alert('Failed to save some documents.');
//             }

//         } catch (error) {
//             console.error('Save error:', error);
//             alert('An error occurred while saving documents.');
//         }
//     };

//     const handleCancelUpload = (id) => {
//         setFiles(prevFiles => prevFiles.filter(f => f.id !== id));
//     };

//     return (
//         <div className="dashboard-container">
//             <header className="dashboard-header">
//                 <div className="header-left">
//                     <div className="logo-section">
//                         <div className="cognivault-logo"></div>
//                         <span className="logo-text">CogniVault</span>
//                     </div>
//                     <nav className="main-nav">
//                         <ul>
//                             <li><a href="#" onClick={() => handleNavClick('My Documents', '/dashboard')} className={`nav-link ${activeNav === 'My Documents' ? 'active' : ''}`}>My Documents</a></li>
//                             <li><a href="#" onClick={() => handleNavClick('Upload', '/upload')} className={`nav-link ${activeNav === 'Upload' ? 'active' : ''}`}>Upload</a></li>
//                             <li><a href="#" onClick={() => handleNavClick('Settings', '/settings')} className={`nav-link ${activeNav === 'Settings' ? 'active' : ''}`}>Settings</a></li>
//                         </ul>
//                     </nav>
//                 </div>
//                 <div className="header-right">
//                     <div className="search-container">
//                         <FaSearch className="search-icon" />
//                         <input className="search-input" type="text" placeholder="Search documents..." />
//                     </div>
//                     <div className="user-profile-menu">
//                         <div className="user-profile-trigger" onClick={toggleDropdown}>
//                             <div className="user-avatar">{userName[0]?.toUpperCase()}</div>
//                             <span className="user-name-display">{userName}</span>
//                         </div>
//                         {isDropdownOpen && (
//                             <div className="dropdown-menu">
//                                 <a onClick={handleLogout} className="logout-btn" href="#">Logout</a>
//                             </div>
//                         )}
//                     </div>
//                 </div>
//             </header>

//             <main className="dashboard-main upload-main">
//                 <section className="upload-header-section">
//                     <h1>Upload Documents</h1>
//                     <p>Let AI organize and categorize your documents automatically</p>
//                 </section>

//                 <section className="upload-section">
//                     <div
//                         className={`drag-drop-area ${isDragging ? 'dragging' : ''}`}
//                         onDragEnter={handleDragEnter}
//                         onDragLeave={handleDragLeave}
//                         onDragOver={handleDragOver}
//                         onDrop={handleDrop}
//                     >
//                         <FaUpload className="upload-icon-main" />
//                         <p>Drag & drop your files here</p>
//                         <p className="or-text">or</p>
//                         <input
//                             type="file"
//                             multiple
//                             onChange={handleFileSelect}
//                             style={{ display: 'none' }}
//                             id="file-upload"
//                         />
//                         <label htmlFor="file-upload" className="browse-btn">
//                             Browse Files
//                         </label>
//                         <p className="support-text">Supports PDF, Images, and Text files up to 10MB</p>
//                     </div>
//                 </section>

//                 {files.length > 0 && (
//                     <section className="processing-section">
//                         <h2>Processing Files ({files.length})</h2>
//                         <div className="processing-list">
//                             {files.map(fileItem => (
//                                 <div key={fileItem.id} className="processing-item">
//                                     <div className="processing-header">
//                                         <div className="file-info-header">
//                                             {fileItem.status === 'complete' && <FaCheckCircle className="status-icon success" />}
//                                             {fileItem.status !== 'complete' && <FaBrain className="status-icon processing" />}
//                                             <span className="file-name">{fileItem.originalName}</span>
//                                             <span className="file-size">{(fileItem.file.size / 1024).toFixed(1)} KB</span>
//                                         </div>
//                                         <FaTimesCircle className="cancel-icon" onClick={() => handleCancelUpload(fileItem.id)} />
//                                     </div>
//                                     <div className="progress-bar-container">
//                                         <div
//                                             className="progress-bar"
//                                             style={{ width: fileItem.status === 'complete' ? '100%' : `${fileItem.progress}%` }}
//                                         ></div>
//                                     </div>

//                                     {/* NEW: Conditional rendering for AI suggestions with dropdowns */}
//                                     {fileItem.status === 'complete' && fileItem.suggestions && (
//                                         <div className="ai-suggestion-card">
//                                             <div className="ai-suggestion-header">
//                                                 <FaBrain />
//                                                 <span>AI Suggestions</span>
//                                             </div>
//                                             <div className="ai-suggestion-content">
//                                                 <div className="form-group">
//                                                     <label>Filename</label>
//                                                     <select
//                                                         value={fileItem.finalFilename}
//                                                         onChange={(e) => handleInputChange(fileItem.id, 'finalFilename', e.target.value)}
//                                                     >
//                                                         {fileItem.suggestions.filenames.map((name, i) => (
//                                                             <option key={i} value={name}>{name}</option>
//                                                         ))}
//                                                         <option value="Other">Other...</option>
//                                                     </select>
//                                                     {fileItem.isCustomFilename && (
//                                                         <input
//                                                             type="text"
//                                                             placeholder="Enter custom filename"
//                                                             value={fileItem.finalFilename}
//                                                             onChange={(e) => handleInputChange(fileItem.id, 'finalFilename', e.target.value)}
//                                                         />
//                                                     )}
//                                                 </div>
//                                                 <div className="form-group">
//                                                     <label>Folder</label>
//                                                     <select
//                                                         value={fileItem.finalFolder}
//                                                         onChange={(e) => handleInputChange(fileItem.id, 'finalFolder', e.target.value)}
//                                                     >
//                                                         {fileItem.suggestions.folders.map((folder, i) => (
//                                                             <option key={i} value={folder}>{folder}</option>
//                                                         ))}
//                                                         <option value="Other">Other...</option>
//                                                     </select>
//                                                     {fileItem.isCustomFolder && (
//                                                         <input
//                                                             type="text"
//                                                             placeholder="Enter custom folder"
//                                                             value={fileItem.finalFolder}
//                                                             onChange={(e) => handleInputChange(fileItem.id, 'finalFolder', e.target.value)}
//                                                         />
//                                                     )}
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     )}
//                                 </div>
//                             ))}
//                         </div>
//                         <div className="upload-actions">
//                             <button className="secondary-btn" onClick={() => setFiles([])}>Cancel</button>
//                             <button className="primary-btn" onClick={handleSaveAll}>Save All Documents</button>
//                         </div>
//                     </section>
//                 )}
//             </main>
//         </div>
//     );
// };

// export default Upload;




// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { FaFileAlt, FaBrain, FaCheckCircle, FaTimesCircle, FaUpload, FaSearch, FaFilter, FaSortAlphaDown, FaList, FaTh, FaCalendarAlt } from 'react-icons/fa'; // Added FaCalendarAlt for date
// import './Dashboard.css';
// import './Upload.css';

// // Updated initial state for file objects (ADDED dueDate and keyword)
// const initialFileState = {
//     id: null,
//     file: null,
//     originalName: '',
//     filePath: '',
//     progress: 0,
//     status: 'pending', // pending, uploading, complete, error
//     suggestions: { filenames: [], folders: [], dueDate: null, keyword: '' }, // ADDED dueDate and keyword in suggestions
//     finalFilename: '',
//     finalFolder: '',
//     dueDate: null, // NEW: Field to store the final selected/AI due date
//     keyword: '',   // NEW: Field to store the primary keyword
//     isCustomFilename: false,
//     isCustomFolder: false,
// };

// const Upload = () => {
//     const navigate = useNavigate();
//     const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//     const [userName, setUserName] = useState('User');
//     const [userId, setUserId] = useState(null);
//     const [activeNav, setActiveNav] = useState('Upload');
//     const [isDragging, setIsDragging] = useState(false);
//     const [files, setFiles] = useState([]);

//     useEffect(() => {
//         const nameFromStorage = localStorage.getItem('userName');
//         const idFromStorage = localStorage.getItem('userId');
//         if (nameFromStorage && idFromStorage) {
//             setUserName(nameFromStorage);
//             setUserId(idFromStorage);
//         } else {
//              // Basic protection redirect
//              navigate('/');
//         }
//     }, [navigate]);

//     const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);

//     const handleLogout = () => {
//         localStorage.removeItem('userName');
//         localStorage.removeItem('userId');
//         navigate('/');
//     };

//     const handleNavClick = (navName, path) => {
//         // NOTE: 'Settings' path is commented out as the component doesn't exist yet
//         // We'll add the new 'Ask the Doc' feature here later.
//         setActiveNav(navName);
//         navigate(path);
//     };

//     // --- Drag and Drop Handlers (Remain unchanged) ---
//     const handleDragEnter = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         setIsDragging(true);
//     };

//     const handleDragLeave = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         setIsDragging(false);
//     };

//     const handleDragOver = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//     };

//     const handleDrop = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         setIsDragging(false);
//         const droppedFiles = Array.from(e.dataTransfer.files);
//         uploadFiles(droppedFiles);
//     };

//     const handleFileSelect = (e) => {
//         const selectedFiles = Array.from(e.target.files);
//         uploadFiles(selectedFiles);
//     };
//     // --------------------------------------------------

//     const uploadFiles = (newFiles) => {
//         newFiles.forEach(file => {
//             const fileItem = {
//                 ...initialFileState,
//                 id: file.name + Date.now(),
//                 file: file,
//                 originalName: file.name,
//                 status: 'uploading'
//             };
//             setFiles(prevFiles => [...prevFiles, fileItem]);
//             sendFileToBackend(fileItem);
//         });
//     };

//     // UPDATED: sendFileToBackend to handle new AI response keys
//     const sendFileToBackend = async (fileItem) => {
//         const formData = new FormData();
//         formData.append('file', fileItem.file);

//         try {
//             const response = await fetch('http://localhost:5000/upload', {
//                 method: 'POST',
//                 body: formData,
//             });

//             if (!response.ok) {
//                 throw new Error('File upload failed or AI processing error.');
//             }

//             const data = await response.json();

//             if (data.file && data.file.suggestions) {
//                 const suggestions = data.file.suggestions;
//                 setFiles(prevFiles => prevFiles.map(f =>
//                     f.id === fileItem.id
//                         ? {
//                               ...f,
//                               status: 'complete',
//                               suggestions: suggestions,
//                               filePath: data.file.filePath,
//                               // Set initial final values from the first suggestion/AI data
//                               finalFilename: suggestions.filenames[0] || f.originalName.split('.')[0],
//                               finalFolder: suggestions.folders[0] || 'Uncategorized',
//                               dueDate: suggestions.dueDate, // NEW
//                               keyword: suggestions.keyword, // NEW
//                           }
//                         : f
//                 ));
//             }
//         } catch (error) {
//             console.error('Upload Error:', error);
//             setFiles(prevFiles => prevFiles.map(f =>
//                 f.id === fileItem.id ? { ...f, status: 'error' } : f
//             ));
//         }
//     };

//     // Handle input changes (now supports file/folder and will support manual date input later)
//     const handleInputChange = (id, field, value) => {
//         setFiles(prevFiles => prevFiles.map(f => {
//             if (f.id === id) {
//                 if (field === 'finalFilename') {
//                     const isCustom = f.suggestions.filenames.includes(value) ? false : (value !== 'Other');
//                     return { ...f, finalFilename: value, isCustomFilename: isCustom };
//                 } else if (field === 'finalFolder') {
//                     const isCustom = f.suggestions.folders.includes(value) ? false : (value !== 'Other');
//                     return { ...f, finalFolder: value, isCustomFolder: isCustom };
//                 }
//             }
//             return f;
//         }));
//     };

//     // UPDATED: handleSaveAll to include dueDate and keyword in the payload
//     const handleSaveAll = async () => {
//         if (!userId) {
//             alert('User not logged in. Redirecting to login.');
//             navigate('/');
//             return;
//         }

//         const documentsToSave = files.filter(f => f.status === 'complete');
//         if (documentsToSave.length === 0) {
//             alert('No files to save.');
//             return;
//         }

//         try {
//             const savePromises = documentsToSave.map(fileItem =>
//                 fetch('http://localhost:5000/documents/save', {
//                     method: 'POST',
//                     headers: { 'Content-Type': 'application/json' },
//                     body: JSON.stringify({
//                         userId: userId,
//                         originalName: fileItem.originalName,
//                         filePath: fileItem.filePath,
//                         aiFilename: fileItem.finalFilename,
//                         aiFolder: fileItem.finalFolder,
//                         dueDate: fileItem.dueDate, // NEW: Pass dueDate
//                         keyword: fileItem.keyword, // NEW: Pass keyword
//                     })
//                 })
//             );

//             const responses = await Promise.all(savePromises);
//             const allSucceeded = responses.every(res => res.ok);

//             if (allSucceeded) {
//                 alert('All documents saved successfully!');
//                 setFiles([]);
//                 navigate('/dashboard');
//             } else {
//                 alert('Failed to save some documents.');
//             }

//         } catch (error) {
//             console.error('Save error:', error);
//             alert('An error occurred while saving documents.');
//         }
//     };

//     const handleCancelUpload = (id) => {
//         setFiles(prevFiles => prevFiles.filter(f => f.id !== id));
//     };

//     return (
//         <div className="dashboard-container">
//             <header className="dashboard-header">
//                 <div className="header-left">
//                     <div className="logo-section">
//                         <div className="cognivault-logo"></div>
//                         <span className="logo-text">CogniVault</span>
//                     </div>
//                     <nav className="main-nav">
//                         <ul>
//                             <li><a href="#" onClick={() => handleNavClick('My Documents', '/dashboard')} className={`nav-link ${activeNav === 'My Documents' ? 'active' : ''}`}>My Documents</a></li>
//                             <li><a href="#" onClick={() => handleNavClick('Upload', '/upload')} className={`nav-link ${activeNav === 'Upload' ? 'active' : ''}`}>Upload</a></li>
//                             {/* NOTE: You will update the navigation in Dashboard.js/Upload.js later for 'Ask the Doc' */}
//                             <li><a href="#" onClick={() => handleNavClick('Settings', '/settings')} className={`nav-link ${activeNav === 'Settings' ? 'active' : ''}`}>Settings</a></li>
//                         </ul>
//                     </nav>
//                 </div>
//                 <div className="header-right">
//                     <div className="search-container">
//                         <FaSearch className="search-icon" />
//                         <input className="search-input" type="text" placeholder="Search documents..." />
//                     </div>
//                     <div className="user-profile-menu">
//                         <div className="user-profile-trigger" onClick={toggleDropdown}>
//                             <div className="user-avatar">{userName[0]?.toUpperCase()}</div>
//                             <span className="user-name-display">{userName}</span>
//                         </div>
//                         {isDropdownOpen && (
//                             <div className="dropdown-menu">
//                                 <a onClick={handleLogout} className="logout-btn" href="#">Logout</a>
//                             </div>
//                         )}
//                     </div>
//                 </div>
//             </header>

//             <main className="dashboard-main upload-main">
//                 <section className="upload-header-section">
//                     <h1>Upload Documents</h1>
//                     <p>Let AI organize and categorize your documents automatically</p>
//                 </section>

//                 <section className="upload-section">
//                     <div
//                         className={`drag-drop-area ${isDragging ? 'dragging' : ''}`}
//                         onDragEnter={handleDragEnter}
//                         onDragLeave={handleDragLeave}
//                         onDragOver={handleDragOver}
//                         onDrop={handleDrop}
//                     >
//                         <FaUpload className="upload-icon-main" />
//                         <p>Drag & drop your files here</p>
//                         <p className="or-text">or</p>
//                         <input
//                             type="file"
//                             multiple
//                             onChange={handleFileSelect}
//                             style={{ display: 'none' }}
//                             id="file-upload"
//                         />
//                         <label htmlFor="file-upload" className="browse-btn">
//                             Browse Files
//                         </label>
//                         <p className="support-text">Supports PDF, Images, and Text files up to 10MB</p>
//                     </div>
//                 </section>

//                 {files.length > 0 && (
//                     <section className="processing-section">
//                         <h2>Processing Files ({files.length})</h2>
//                         <div className="processing-list">
//                             {files.map(fileItem => (
//                                 <div key={fileItem.id} className="processing-item">
//                                     <div className="processing-header">
//                                         <div className="file-info-header">
//                                             {fileItem.status === 'complete' && <FaCheckCircle className="status-icon success" />}
//                                             {fileItem.status !== 'complete' && <FaBrain className="status-icon processing" />}
//                                             <span className="file-name">{fileItem.originalName}</span>
//                                             <span className="file-size">{(fileItem.file.size / 1024).toFixed(1)} KB</span>
//                                         </div>
//                                         <FaTimesCircle className="cancel-icon" onClick={() => handleCancelUpload(fileItem.id)} />
//                                     </div>
//                                     <div className="progress-bar-container">
//                                         <div
//                                             className="progress-bar"
//                                             style={{ width: fileItem.status === 'complete' ? '100%' : `${fileItem.progress}%` }}
//                                         ></div>
//                                     </div>

//                                     {/* Conditional rendering for AI suggestions with dropdowns */}
//                                     {fileItem.status === 'complete' && fileItem.suggestions && (
//                                         <div className="ai-suggestion-card">
//                                             <div className="ai-suggestion-header">
//                                                 <FaBrain />
//                                                 <span>AI Suggestions</span>
//                                             </div>
//                                             <div className="ai-suggestion-content">
//                                                 <div className="form-group filename-group">
//                                                     <label>Filename</label>
//                                                     <select
//                                                         value={fileItem.finalFilename}
//                                                         onChange={(e) => handleInputChange(fileItem.id, 'finalFilename', e.target.value)}
//                                                     >
//                                                         {fileItem.suggestions.filenames.map((name, i) => (
//                                                             <option key={i} value={name}>{name}</option>
//                                                         ))}
//                                                         <option value="Other">Other...</option>
//                                                     </select>
//                                                     {fileItem.isCustomFilename && (
//                                                         <input
//                                                             type="text"
//                                                             placeholder="Enter custom filename"
//                                                             value={fileItem.finalFilename}
//                                                             onChange={(e) => handleInputChange(fileItem.id, 'finalFilename', e.target.value)}
//                                                         />
//                                                     )}
//                                                 </div>
//                                                 <div className="form-group folder-group">
//                                                     <label>Folder</label>
//                                                     <select
//                                                         value={fileItem.finalFolder}
//                                                         onChange={(e) => handleInputChange(fileItem.id, 'finalFolder', e.target.value)}
//                                                     >
//                                                         {fileItem.suggestions.folders.map((folder, i) => (
//                                                             <option key={i} value={folder}>{folder}</option>
//                                                         ))}
//                                                         <option value="Other">Other...</option>
//                                                     </select>
//                                                     {fileItem.isCustomFolder && (
//                                                         <input
//                                                             type="text"
//                                                             placeholder="Enter custom folder"
//                                                             value={fileItem.finalFolder}
//                                                             onChange={(e) => handleInputChange(fileItem.id, 'finalFolder', e.target.value)}
//                                                         />
//                                                     )}
//                                                 </div>
//                                                 {/* NEW: Due Date Display/Input */}
//                                                 <div className="form-group date-group">
//                                                     <label><FaCalendarAlt /> Due Date</label>
//                                                     {/* NOTE: For simplicity now, we just display the AI date, or allow manual override if needed */}
//                                                     <input
//                                                         type="date"
//                                                         value={fileItem.dueDate || ''}
//                                                         onChange={(e) => setFiles(prevFiles => prevFiles.map(f => f.id === fileItem.id ? { ...f, dueDate: e.target.value } : f))}
//                                                     />
//                                                     {fileItem.dueDate && <p className="date-info">AI Found: {fileItem.dueDate}</p>}
//                                                     {!fileItem.dueDate && <p className="date-info">No date found.</p>}
//                                                 </div>
//                                                 {/* NEW: Keyword Display */}
//                                                 <div className="form-group keyword-group">
//                                                     <label>Keyword / Topic</label>
//                                                     <input
//                                                         type="text"
//                                                         readOnly
//                                                         value={fileItem.keyword || 'N/A'}
//                                                         className="read-only-input"
//                                                         title="Used for A* Search"
//                                                     />
//                                                 </div>
//                                                 {/* End of NEW fields */}
//                                             </div>
//                                         </div>
//                                     )}
//                                 </div>
//                             ))}
//                         </div>
//                         <div className="upload-actions">
//                             <button className="secondary-btn" onClick={() => setFiles([])}>Cancel</button>
//                             <button className="primary-btn" onClick={handleSaveAll}>Save All Documents</button>
//                         </div>
//                     </section>
//                 )}
//             </main>
//         </div>
//     );
// };

// export default Upload;



//worrkkinnnngsssss2

// // Upload.js

// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { FaBrain, FaCheckCircle, FaTimesCircle, FaUpload, FaCalendarAlt } from 'react-icons/fa';
// import './Dashboard.css';
// import './Upload.css';

// // Added state to handle the custom input fields for the dropdowns
// const initialFileState = {
//     id: null, file: null, originalName: '', filePath: '', progress: 0, status: 'pending',
//     suggestions: { filenames: [], folders: [], dueDate: null, keyword: '', aiCategory: '' },
//     finalFilename: '', finalFolder: '', dueDate: null, keyword: '', aiCategory: '',
//     isCustomFilename: false, isCustomFolder: false,
// };

// const Upload = () => {
//     const navigate = useNavigate();
//     const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//     const [userName, setUserName] = useState('User');
//     const [userId, setUserId] = useState(null);
//     const [isDragging, setIsDragging] = useState(false);
//     const [files, setFiles] = useState([]);

//     useEffect(() => {
//         const name = localStorage.getItem('userName');
//         const id = localStorage.getItem('userId');
//         if (name && id) {
//             setUserName(name);
//             setUserId(id);
//         } else {
//             navigate('/');
//         }
//     }, [navigate]);

//     const handleNavClick = (path) => navigate(path);
//     const handleDragEnter = e => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
//     const handleDragLeave = e => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
//     const handleDragOver = e => { e.preventDefault(); e.stopPropagation(); };
//     const handleDrop = e => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); uploadFiles(Array.from(e.dataTransfer.files)); };
//     const handleFileSelect = e => { uploadFiles(Array.from(e.target.files)); };

//     const uploadFiles = (newFiles) => {
//         newFiles.forEach(file => {
//             const fileItem = { ...initialFileState, id: file.name + Date.now(), file, originalName: file.name, status: 'uploading' };
//             setFiles(prev => [...prev, fileItem]);
//             sendFileToBackend(fileItem);
//         });
//     };

//     const sendFileToBackend = async (fileItem) => {
//         const formData = new FormData();
//         formData.append('file', fileItem.file);
//         setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, progress: 50 } : f));
//         try {
//             const response = await fetch('http://localhost:5000/upload', { method: 'POST', body: formData });
//             if (!response.ok) throw new Error('Upload failed.');
//             const data = await response.json();
//             const { suggestions } = data.file;
//             setFiles(prev => prev.map(f =>
//                 f.id === fileItem.id ? {
//                     ...f,
//                     status: 'complete',
//                     progress: 100,
//                     suggestions,
//                     filePath: data.file.filePath,
//                     // populate final choices using suggestions with safe fallbacks
//                     finalFilename: suggestions.filenames && suggestions.filenames[0] ? suggestions.filenames[0] : (f.originalName ? f.originalName.split('.')[0] : ''),
//                     finalFolder: suggestions.folders && suggestions.folders[0] ? suggestions.folders[0] : (suggestions.aiCategory || 'Uncategorized'),
//                     dueDate: suggestions.dueDate || f.dueDate,
//                     keyword: suggestions.keyword || f.keyword,
//                     aiCategory: suggestions.aiCategory || f.aiCategory || 'Uncategorized',
//                 } : f
//             ));
//         } catch (error) {
//             console.error('Upload Error:', error);
//             setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, status: 'error', progress: 100 } : f));
//         }
//     };

//     // UPDATED: This function now handles the logic for the dropdowns and custom text inputs
//     const handleInputChange = (id, field, value) => {
//         setFiles(prev => prev.map(f => {
//             if (f.id !== id) return f;

//             // Filename dropdown/select handling
//             if (field === 'finalFilename') {
//                 // If user selected "Other" from dropdown, enable custom filename field
//                 if (value === 'Other') {
//                     return { ...f, finalFilename: '', isCustomFilename: true };
//                 }
//                 // If currently editing a custom filename (isCustomFilename true),
//                 // keep it as custom while updating the value (this prevents disappearing input)
//                 if (f.isCustomFilename) {
//                     return { ...f, finalFilename: value, isCustomFilename: true };
//                 }
//                 // Normal selection from suggestions
//                 return { ...f, finalFilename: value, isCustomFilename: false };
//             }

//             // Folder dropdown/select handling
//             if (field === 'finalFolder') {
//                 if (value === 'Other') {
//                     return { ...f, finalFolder: '', isCustomFolder: true };
//                 }
//                 if (f.isCustomFolder) {
//                     return { ...f, finalFolder: value, isCustomFolder: true };
//                 }
//                 return { ...f, finalFolder: value, isCustomFolder: false };
//             }

//             // Other fields: dueDate, keyword, aiCategory etc.
//             return { ...f, [field]: value };
//         }));
//     };

//     const handleSaveAll = async () => {
//         const documentsToSave = files.filter(f => f.status === 'complete');
//         let successCount = 0;
//         for (const fileItem of documentsToSave) {
//             // Basic validation to prevent saving empty custom names
//             // ensure we have a valid filename and folder - if missing, fallback gracefully
//             const finalFilename = (fileItem.finalFilename && fileItem.finalFilename.trim()) ? fileItem.finalFilename.trim() : (fileItem.suggestions?.filenames?.[0] || (fileItem.originalName ? fileItem.originalName.split('.')[0] : 'Untitled'));
//             const finalFolder = (fileItem.finalFolder && fileItem.finalFolder.trim()) ? fileItem.finalFolder.trim() : (fileItem.suggestions?.folders?.[0] || fileItem.aiCategory || 'Uncategorized');

//             if (!finalFilename || !finalFolder) {
//                 alert(`Please provide a filename and folder for "${fileItem.originalName}".`);
//                 continue; // Skip this file
//             }

//             // Determine whether the user accepted AI suggestions or provided custom values
//             const savedByAI = (!fileItem.isCustomFilename && !fileItem.isCustomFolder);

//             try {
//                 const response = await fetch('http://localhost:5000/documents/save', {
//                     method: 'POST',
//                     headers: { 'Content-Type': 'application/json' },
//                     body: JSON.stringify({
//                         userId,
//                         originalName: fileItem.originalName,
//                         filePath: fileItem.filePath,
//                         aiFilename: finalFilename,
//                         aiFolder: finalFolder,
//                         dueDate: fileItem.dueDate,
//                         keyword: fileItem.keyword,
//                         aiCategory: fileItem.aiCategory || fileItem.suggestions?.aiCategory || 'Uncategorized',
//                         savedByAI, // helpful flag for dashboard; backend may ignore unknown fields but it's useful client-side if persisted
//                     })
//                 });
//                 if (response.ok) successCount++;
//                 else console.warn(`Failed saving ${fileItem.originalName}:`, response.statusText);
//             } catch (err) {
//                 console.error('Save Error:', err);
//             }
//         }
//         alert(`Saved ${successCount} of ${documentsToSave.length} documents.`);
//         if (successCount > 0) navigate('/dashboard');
//     };

//     return (
//         <div className="dashboard-container">
//             <header className="dashboard-header">
//                 {/* Header content is unchanged */}
//             </header>
//             <main className="dashboard-main upload-main">
//                 <section className="upload-header-section">
//                     <h1>Upload Documents</h1>
//                     <p>Let AI organize your documents automatically.</p>
//                 </section>
//                 <section className="upload-section">
//                     <div className={`drag-drop-area ${isDragging ? 'dragging' : ''}`} onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop}>
//                         <FaUpload className="upload-icon-main" />
//                         <p>Drag & drop your files here</p>
//                         <p className="or-text">or</p>
//                         <input type="file" multiple onChange={handleFileSelect} style={{ display: 'none' }} id="file-upload" />
//                         <label htmlFor="file-upload" className="browse-btn">Browse Files</label>
//                         <p className="support-text">Supports PDF & Text files up to 10MB</p>
//                     </div>
//                 </section>
//                 {files.length > 0 && (
//                     <section className="processing-section">
//                         <h2>Processing Files ({files.length})</h2>
//                         <div className="processing-list">
//                             {files.map(item => (
//                                 <div key={item.id} className="processing-item">
//                                     <div className="processing-header">
//                                         <div className="file-info-header">
//                                             {item.status === 'complete' && <FaCheckCircle className="status-icon success" />}
//                                             {item.status === 'uploading' && <FaBrain className="status-icon processing" />}
//                                             {item.status === 'error' && <FaTimesCircle className="status-icon error" />}
//                                             <span className="file-name">{item.originalName}</span>
//                                         </div>
//                                         <FaTimesCircle className="cancel-icon" onClick={() => setFiles(files.filter(f => f.id !== item.id))} />
//                                     </div>
//                                     <div className="progress-bar-container"><div className="progress-bar" style={{ width: `${item.progress}%` }}></div></div>
//                                     {item.status === 'complete' && (
//                                         <div className="ai-suggestion-card">
//                                             <div className="ai-suggestion-header"><FaBrain /><span>AI Suggestions</span></div>
//                                             <div className="ai-suggestion-content">
//                                                 {/* UPDATED: Filename dropdown */}
//                                                 <div className="form-group">
//                                                     <label>Filename</label>
//                                                     <select value={item.isCustomFilename ? 'Other' : (item.finalFilename || (item.suggestions?.filenames?.[0] || ''))} onChange={e => handleInputChange(item.id, 'finalFilename', e.target.value)}>
//                                                         {item.suggestions?.filenames?.map((name, i) => (<option key={i} value={name}>{name}</option>))}
//                                                         <option value="Other">Other (Custom)...</option>
//                                                     </select>
//                                                     {item.isCustomFilename && (
//                                                         <input
//                                                             type="text"
//                                                             className="custom-input"
//                                                             placeholder="Enter custom filename"
//                                                             // keep input visible while user is typing: preserve isCustomFilename in handleInputChange
//                                                             value={item.finalFilename}
//                                                             onChange={e => handleInputChange(item.id, 'finalFilename', e.target.value)}
//                                                         />
//                                                     )}
//                                                 </div>
//                                                 {/* UPDATED: Folder dropdown */}
//                                                 <div className="form-group">
//                                                     <label>Folder ({item.aiCategory})</label>
//                                                     <select value={item.isCustomFolder ? 'Other' : (item.finalFolder || (item.suggestions?.folders?.[0] || 'Uncategorized'))} onChange={e => handleInputChange(item.id, 'finalFolder', e.target.value)}>
//                                                         {item.suggestions?.folders?.map((folder, i) => (<option key={i} value={folder}>{folder}</option>))}
//                                                         <option value="Other">Other (Custom)...</option>
//                                                     </select>
//                                                     {item.isCustomFolder && (
//                                                         <input
//                                                             type="text"
//                                                             className="custom-input"
//                                                             placeholder="Enter custom folder"
//                                                             value={item.finalFolder}
//                                                             onChange={e => handleInputChange(item.id, 'finalFolder', e.target.value)}
//                                                         />
//                                                     )}
//                                                 </div>
//                                                 <div className="form-group"><label><FaCalendarAlt /> Due Date</label><input type="date" value={item.dueDate || ''} onChange={e => handleInputChange(item.id, 'dueDate', e.target.value)} /></div>
//                                                 <div className="form-group"><label>Keyword</label><input type="text" readOnly value={item.keyword || 'N/A'} /></div>
//                                             </div>
//                                         </div>
//                                     )}
//                                 </div>
//                             ))}
//                         </div>
//                         <div className="upload-actions">
//                             <button className="secondary-btn" onClick={() => setFiles([])}>Cancel</button>
//                             <button className="primary-btn" onClick={handleSaveAll}>Save All Documents</button>
//                         </div>
//                     </section>
//                 )}
//             </main>
//         </div>
//     );
// };

// export default Upload;


// Upload.js

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBrain, FaCheckCircle, FaTimesCircle, FaUpload, FaCalendarAlt, FaSearch } from 'react-icons/fa';
import './Dashboard.css';
import './Upload.css';

const initialFileState = {
    id: null, file: null, originalName: '', filePath: '', progress: 0, status: 'pending',
    suggestions: { filenames: [], folders: [], dueDate: null, keyword: '', aiCategory: '' },
    finalFilename: '', finalFolder: '', dueDate: null, keyword: '', aiCategory: '',
    isCustomFilename: false, isCustomFolder: false,
};

const Upload = () => {
    const navigate = useNavigate();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [userName, setUserName] = useState('User');
    const [userId, setUserId] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [files, setFiles] = useState([]);

    useEffect(() => {
        const name = localStorage.getItem('userName');
        const id = localStorage.getItem('userId');
        if (name && id) {
            setUserName(name);
            setUserId(id);
        } else {
            navigate('/');
        }
    }, [navigate]);
    
    const handleLogout = () => { localStorage.clear(); navigate('/'); };
    const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);
    const handleDragEnter = e => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
    const handleDragLeave = e => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
    const handleDragOver = e => { e.preventDefault(); e.stopPropagation(); };
    const handleDrop = e => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); uploadFiles(Array.from(e.dataTransfer.files)); };
    const handleFileSelect = e => { uploadFiles(Array.from(e.target.files)); };

    const uploadFiles = (newFiles) => {
        newFiles.forEach(file => {
            const fileItem = { ...initialFileState, id: file.name + Date.now(), file, originalName: file.name, status: 'uploading' };
            setFiles(prev => [...prev, fileItem]);
            sendFileToBackend(fileItem);
        });
    };

    const sendFileToBackend = async (fileItem) => {
        const formData = new FormData();
        formData.append('file', fileItem.file);
        setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, progress: 50 } : f));
        try {
            const response = await fetch('http://localhost:5000/upload', { method: 'POST', body: formData });
            if (!response.ok) throw new Error('Upload failed.');
            const data = await response.json();
            const { suggestions, documentContent } = data.file;
            setFiles(prev => prev.map(f =>
                f.id === fileItem.id ? {
                    ...f,
                    status: 'complete',
                    progress: 100,
                    suggestions,
                    filePath: data.file.filePath,
                    documentContent: documentContent,
                    finalFilename: suggestions?.filenames?.[0] || f.originalName.split('.')[0],
                    finalFolder: suggestions?.folders?.[0] || suggestions.aiCategory || 'Uncategorized',
                    dueDate: suggestions.dueDate,
                    keyword: suggestions.keyword,
                    aiCategory: suggestions.aiCategory || 'Uncategorized',
                } : f
            ));
        } catch (error) {
            console.error('Upload Error:', error);
            setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, status: 'error', progress: 100 } : f));
        }
    };

    // ✅ FIXED: This function now synchronizes the category with the selected folder.
    const handleInputChange = (id, field, value) => {
        setFiles(prev => prev.map(f => {
            if (f.id !== id) return f;

            if (field === 'finalFilename') {
                if (value === 'Other') return { ...f, finalFilename: '', isCustomFilename: true };
                return { ...f, finalFilename: value, isCustomFilename: f.isCustomFilename };
            }

            if (field === 'finalFolder') {
                if (value === 'Other') {
                    // When user chooses 'Other', enable custom input and clear folder/category
                    return { ...f, finalFolder: '', aiCategory: '', isCustomFolder: true };
                }
                // When a folder is selected or typed, update BOTH folder and category
                return { ...f, finalFolder: value, aiCategory: value, isCustomFolder: f.isCustomFolder };
            }
            
            // Handle other fields like dueDate
            return { ...f, [field]: value };
        }));
    };

    // ✅ IMPROVED: This function now sends the synchronized category and has better fallbacks.
    const handleSaveAll = async () => {
        const documentsToSave = files.filter(f => f.status === 'complete');
        let successCount = 0;
        for (const fileItem of documentsToSave) {
            // Use the final folder as the category, with a robust fallback to 'Uncategorized'
            const finalFolder = (fileItem.finalFolder || '').trim();
            const finalCategory = finalFolder || 'Uncategorized';
            const finalFilename = (fileItem.finalFilename || '').trim() || fileItem.originalName.split('.')[0];

            try {
                const response = await fetch('http://localhost:5000/documents/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId,
                        originalName: fileItem.originalName,
                        filePath: fileItem.filePath,
                        aiFilename: finalFilename,
                        aiFolder: finalCategory, // Send the final choice
                        aiCategory: finalCategory, // Send the same final choice for the category tag
                        dueDate: fileItem.dueDate,
                        keyword: fileItem.keyword,
                        documentContent: fileItem.documentContent,
                    })
                });
                if (response.ok) successCount++;
            } catch (err) {
                console.error('Save Error:', err);
            }
        }
        alert(`Saved ${successCount} of ${documentsToSave.length} documents successfully.`);
        if (successCount > 0) navigate('/dashboard');
    };

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                 <div className="header-left">
                    <div className="logo-section">
                        <div className="cognivault-logo"></div>
                        <span className="logo-text">CogniVault</span>
                    </div>
                    <nav className="main-nav">
                        <ul>
                            <li><a href="#" onClick={() => navigate('/dashboard')} className="nav-link">My Documents</a></li>
                            <li><a href="#" onClick={() => navigate('/upload')} className="nav-link active">Upload</a></li>
                            <li><a href="#" onClick={() => navigate('/settings')} className="nav-link">Settings</a></li>
                        </ul>
                    </nav>
                </div>
                <div className="header-right">
                    <div className="search-container">
                        <FaSearch className="search-icon" />
                        <input className="search-input" type="text" placeholder="Search documents..." />
                    </div>
                    <div className="user-profile-menu">
                        <div className="user-profile-trigger" onClick={toggleDropdown}><div className="user-avatar">{userName[0]?.toUpperCase()}</div><span className="user-name-display">{userName}</span></div>
                        {isDropdownOpen && (<div className="dropdown-menu"><a onClick={handleLogout} className="logout-btn" href="#">Logout</a></div>)}
                    </div>
                </div>
            </header>
            <main className="dashboard-main upload-main">
                <section className="upload-header-section">
                    <h1>Upload Documents</h1>
                    <p>Let AI organize your documents automatically.</p>
                </section>
                <section className="upload-section">
                    <div className={`drag-drop-area ${isDragging ? 'dragging' : ''}`} onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop}>
                        <FaUpload className="upload-icon-main" />
                        <p>Drag & drop your files here</p>
                        <p className="or-text">or</p>
                        <input type="file" multiple onChange={handleFileSelect} style={{ display: 'none' }} id="file-upload" />
                        <label htmlFor="file-upload" className="browse-btn">Browse Files</label>
                        <p className="support-text">Supports PDF & Text files up to 10MB</p>
                    </div>
                </section>
                {files.length > 0 && (
                    <section className="processing-section">
                        <h2>Processing Files ({files.length})</h2>
                        <div className="processing-list">
                            {files.map(item => (
                                <div key={item.id} className="processing-item">
                                    <div className="processing-header">
                                        <div className="file-info-header">
                                            {item.status === 'complete' && <FaCheckCircle className="status-icon success" />}
                                            {item.status === 'uploading' && <FaBrain className="status-icon processing" />}
                                            {item.status === 'error' && <FaTimesCircle className="status-icon error" />}
                                            <span className="file-name">{item.originalName}</span>
                                        </div>
                                        <FaTimesCircle className="cancel-icon" onClick={() => setFiles(files.filter(f => f.id !== item.id))} />
                                    </div>
                                    <div className="progress-bar-container"><div className="progress-bar" style={{ width: `${item.progress}%` }}></div></div>
                                    {item.status === 'complete' && (
                                        <div className="ai-suggestion-card">
                                            <div className="ai-suggestion-header"><FaBrain /><span>AI Suggestions</span></div>
                                            <div className="ai-suggestion-content">
                                                <div className="form-group">
                                                    <label>Filename</label>
                                                    <select value={item.isCustomFilename ? 'Other' : item.finalFilename} onChange={e => handleInputChange(item.id, 'finalFilename', e.target.value)}>
                                                        {item.suggestions?.filenames?.map((name, i) => (<option key={i} value={name}>{name}</option>))}
                                                        <option value="Other">Other (Custom)...</option>
                                                    </select>
                                                    {item.isCustomFilename && (
                                                        <input type="text" className="custom-input" placeholder="Enter custom filename" value={item.finalFilename} onChange={e => handleInputChange(item.id, 'finalFilename', e.target.value)} />
                                                    )}
                                                </div>
                                                <div className="form-group">
                                                    <label>Folder / Category</label>
                                                    <select value={item.isCustomFolder ? 'Other' : item.finalFolder} onChange={e => handleInputChange(item.id, 'finalFolder', e.target.value)}>
                                                        {item.suggestions?.folders?.map((folder, i) => (<option key={i} value={folder}>{folder}</option>))}
                                                        <option value="Other">Other (Custom)...</option>
                                                    </select>
                                                    {item.isCustomFolder && (
                                                        <input type="text" className="custom-input" placeholder="Enter custom folder" value={item.finalFolder} onChange={e => handleInputChange(item.id, 'finalFolder', e.target.value)} />
                                                    )}
                                                </div>
                                                <div className="form-group"><label><FaCalendarAlt /> Due Date</label><input type="date" value={item.dueDate || ''} onChange={e => handleInputChange(item.id, 'dueDate', e.target.value)} /></div>
                                                <div className="form-group"><label>Keyword</label><input type="text" readOnly value={item.keyword || 'N/A'} /></div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                        <div className="upload-actions">
                            <button className="secondary-btn" onClick={() => setFiles([])}>Cancel All</button>
                            <button className="primary-btn" onClick={handleSaveAll}>Save All Documents</button>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
};

export default Upload;