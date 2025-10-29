// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { FaFileAlt, FaBrain, FaClock, FaFolderOpen, FaSearch, FaFilter, FaSortAlphaDown, FaList, FaTh } from 'react-icons/fa';
// import './Dashboard.css';

// const Dashboard = () => {
//     const navigate = useNavigate();
//     const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//     const [userName, setUserName] = useState('User');
//     const [userId, setUserId] = useState(null);
//     const [activeNav, setActiveNav] = useState('My Documents');
    
//     // State to hold dynamic data
//     const [documents, setDocuments] = useState([]);
//     const [stats, setStats] = useState({
//         totalDocuments: 0,
//         aiOrganized: 0,
//         recentUploads: 0,
//         categories: 0
//     });

//     // Fetch documents from the backend on component mount
//     useEffect(() => {
//         const nameFromStorage = localStorage.getItem('userName');
//         const idFromStorage = localStorage.getItem('userId');
//         if (nameFromStorage && idFromStorage) {
//             setUserName(nameFromStorage);
//             setUserId(idFromStorage);
//             fetchDocuments(idFromStorage);
//         } else {
//             // Redirect to login if not authenticated
//             navigate('/');
//         }
//     }, [navigate]);

//     // Async function to fetch documents
//     const fetchDocuments = async (id) => {
//         try {
//             const response = await fetch(`http://localhost:5000/documents/${id}`);
//             if (!response.ok) {
//                 throw new Error('Failed to fetch documents.');
//             }
//             const fetchedDocuments = await response.json();
//             setDocuments(fetchedDocuments);
//             calculateStats(fetchedDocuments);
//         } catch (error) {
//             console.error('Error fetching documents:', error);
//             // Handle error, maybe show a toast notification
//         }
//     };

//     // Function to calculate stats from the fetched documents
//     const calculateStats = (docs) => {
//         const totalDocuments = docs.length;
//         const aiOrganized = docs.filter(doc => doc.aiCategory && doc.aiFilename).length;
//         const uniqueCategories = [...new Set(docs.map(doc => doc.aiCategory))].length;
        
//         // Calculate recent uploads (last 7 days)
//         const sevenDaysAgo = new Date();
//         sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
//         const recentUploads = docs.filter(doc => new Date(doc.createdAt) > sevenDaysAgo).length;

//         setStats({
//             totalDocuments,
//             aiOrganized,
//             recentUploads,
//             categories: uniqueCategories
//         });
//     };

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

//     // Corrected helper function to get a tag class
//     const getTagClass = (type) => {
//       if (!type) {
//         return 'tag-default'; // Return a default class if type is undefined or null
//       }
//         const tagMap = {
//             'utility bill': 'tag-utility-bill',
//             'identity document': 'tag-identity-document',
//             'medical': 'tag-medical',
//             'financial': 'tag-financial',
//             'education': 'tag-education',
//             'uncategorized': 'tag-uncategorized',
//         };
//         return tagMap[type.toLowerCase()] || 'tag-default';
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

//             <main className="dashboard-main">
//                 <section className="welcome-section">
//                     <h1>Welcome back, {userName}!</h1>
//                     <p>Manage your documents with AI-powered organization</p>
//                 </section>

//                 <section className="stats-cards-grid">
//                     <div className="stat-card">
//                         <div className="stat-content">
//                             <h3>Total Documents</h3>
//                             <span className="stat-value">{stats.totalDocuments}</span>
//                         </div>
//                         <div className="stat-icon-container"><FaFileAlt /></div>
//                     </div>
//                     <div className="stat-card">
//                         <div className="stat-content">
//                             <h3>AI Organized</h3>
//                             <span className="stat-value">{stats.aiOrganized}</span>
//                         </div>
//                         <div className="stat-icon-container"><FaBrain /></div>
//                     </div>
//                     <div className="stat-card">
//                         <div className="stat-content">
//                             <h3>Recent Uploads</h3>
//                             <span className="stat-value">{stats.recentUploads}</span>
//                         </div>
//                         <div className="stat-icon-container"><FaClock /></div>
//                     </div>
//                     <div className="stat-card">
//                         <div className="stat-content">
//                             <h3>Categories</h3>
//                             <span className="stat-value">{stats.categories}</span>
//                         </div>
//                         <div className="stat-icon-container"><FaFolderOpen /></div>
//                     </div>
//                 </section>

//                 <section className="document-list-section">
//                     <div className="document-list-header">
//                         <h2>Your Documents</h2>
//                         <div className="document-actions">
//                              <div className="filter-sort-group">
//                                  <div className="filter-dropdown">
//                                      <FaFilter className="icon" />
//                                      <select className="filter-select">
//                                          <option value="">Filter by Category</option>
//                                      </select>
//                                  </div>
//                                  <div className="sort-dropdown">
//                                      <FaSortAlphaDown className="icon" />
//                                      <select className="sort-select">
//                                          <option value="">Sort by</option>
//                                      </select>
//                                  </div>
//                              </div>
//                              <div className="view-toggle">
//                                  <button className="view-btn active"><FaList /></button>
//                                  <button className="view-btn"><FaTh /></button>
//                              </div>
//                         </div>
//                     </div>

//                     <div className="document-list">
//                         {documents.length > 0 ? (
//                             documents.map((doc, index) => (
//                                 <div key={doc.id} className="document-item">
//                                     <div className="doc-icon-large">📄</div>
//                                     <div className="doc-details">
//                                         {/* Use AI-suggested filename if available */}
//                                         <span className="doc-name">{doc.aiFilename || doc.originalName.split('.')[0]}</span>
//                                         <div className="doc-tags">
//                                             {/* Use AI-suggested category, with a safety check */}
//                                             {doc.aiCategory && <span className={`doc-tag ${getTagClass(doc.aiCategory)}`}>{doc.aiCategory}</span>}
//                                             {doc.aiFolder && <span className="doc-tag tag-ai">AI Folder: {doc.aiFolder}</span>}
//                                         </div>
//                                         {/* Format the date */}
//                                         <span className="doc-date">{new Date(doc.createdAt).toLocaleDateString()}</span>
//                                     </div>
//                                 </div>
//                             ))
//                         ) : (
//                             <p className="empty-docs-message">You have no documents yet.</p>
//                         )}
//                     </div>
//                 </section>
//             </main>
//         </div>
//     );
// };

// export default Dashboard;

// Dashboard.js

// Dashboard.js
//workinnnnnnngggggggggggg

// // Dashboard.js

// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { FaFileAlt, FaBrain, FaClock, FaFolderOpen, FaSearch, FaFilter, FaSortAlphaDown, FaList, FaTh } from 'react-icons/fa';
// import './Dashboard.css';

// const Dashboard = () => {
//     const navigate = useNavigate();
//     const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//     const [userName, setUserName] = useState('User');

//     // Master list of all documents
//     const [documents, setDocuments] = useState([]);

//     // List of documents to display after filtering
//     const [filteredDocuments, setFilteredDocuments] = useState([]);

//     // State to track the active filter ('Total Documents', 'AI Organized', etc.)
//     const [activeFilter, setActiveFilter] = useState('Total Documents');

//     // State for unique categories, used for the 'Categories' view
//     const [categories, setCategories] = useState([]);

//     const [stats, setStats] = useState({
//         totalDocuments: 0,
//         aiOrganized: 0,
//         recentUploads: 0,
//         categories: 0
//     });

//     // Modal / viewer state
//     const [viewerOpen, setViewerOpen] = useState(false);
//     const [viewerDoc, setViewerDoc] = useState(null);
//     const [viewerContent, setViewerContent] = useState(null);
//     const [viewerType, setViewerType] = useState(null); // 'pdf' | 'text' | 'other'

//     const calculateStats = (docs) => {
//         const totalDocuments = docs.length;
//         const aiOrganized = docs.filter(doc => doc.aiCategory && doc.aiCategory !== 'Uncategorized').length;

//         const categoryCounts = docs.reduce((acc, doc) => {
//             if (doc.aiCategory) {
//                 acc[doc.aiCategory] = (acc[doc.aiCategory] || 0) + 1;
//             }
//             return acc;
//         }, {});
//         setCategories(Object.entries(categoryCounts));

//         const sevenDaysAgo = new Date();
//         sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
//         const recentUploads = docs.filter(doc => doc.createdAt && new Date(doc.createdAt) > sevenDaysAgo).length;

//         setStats({ totalDocuments, aiOrganized, recentUploads, categories: Object.keys(categoryCounts).length });
//     };

//     const fetchDocuments = async (id) => {
//         try {
//             const response = await fetch(`http://localhost:5000/documents/${id}`);
//             if (!response.ok) throw new Error('Failed to fetch documents.');
//             const fetchedDocuments = await response.json();

//             setDocuments(fetchedDocuments);
//             setFilteredDocuments(fetchedDocuments);
//             setActiveFilter('Total Documents');

//             calculateStats(fetchedDocuments);
//         } catch (error) {
//             console.error('Error fetching documents:', error);
//         }
//     };

//     useEffect(() => {
//         const nameFromStorage = localStorage.getItem('userName');
//         const idFromStorage = localStorage.getItem('userId');
//         if (nameFromStorage && idFromStorage) {
//             setUserName(nameFromStorage);
//             fetchDocuments(idFromStorage);
//         } else {
//             navigate('/');
//         }
//     }, [navigate]);

//     const handleFilterClick = (filterType) => {
//         setActiveFilter(filterType);

//         if (filterType === 'Total Documents') {
//             setFilteredDocuments(documents);
//         } else if (filterType === 'AI Organized') {
//             // Show only documents that were categorized by AI (not 'Uncategorized')
//             setFilteredDocuments(documents.filter(doc => doc.aiCategory && doc.aiCategory !== 'Uncategorized'));
//         } else if (filterType === 'Recent Uploads') {
//             const sevenDaysAgo = new Date();
//             sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
//             setFilteredDocuments(documents.filter(doc => doc.createdAt && new Date(doc.createdAt) > sevenDaysAgo));
//         } else if (filterType === 'Categories') {
//             // show categories view; we don't set filteredDocuments here
//             setFilteredDocuments([]);
//         }
//     };

//     const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);
//     const handleLogout = () => { localStorage.clear(); navigate('/'); };
//     const handleNavClick = (navName, path) => navigate(path);
//     const getTagClass = (type) => {
//         if (!type) return 'tag-uncategorized';
//         return 'tag-' + type.toLowerCase().replace(/[\s/]/g, '-');
//     };

//     // Open viewer when a doc is clicked
//     const openDocumentViewer = async (doc) => {
//         // doc.filePath is a relative path like 'uploads/<filename>'
//         if (!doc || !doc.filePath) return;
//         const fileUrl = `http://localhost:5000/${doc.filePath}`;

//         // determine type from extension
//         const ext = (doc.originalName || doc.aiFilename || '').split('.').pop()?.toLowerCase();
//         if (ext === 'pdf') {
//             setViewerType('pdf');
//             setViewerContent(fileUrl); // iframe will use this url
//             setViewerDoc(doc);
//             setViewerOpen(true);
//             return;
//         }

//         // For text-like files, try to fetch and display plain content
//         if (['txt', 'md', 'json', 'csv'].includes(ext) || !ext) {
//             try {
//                 const resp = await fetch(fileUrl);
//                 if (!resp.ok) throw new Error('Failed to fetch file content');
//                 const text = await resp.text();
//                 setViewerType('text');
//                 setViewerContent(text);
//                 setViewerDoc(doc);
//                 setViewerOpen(true);
//                 return;
//             } catch (e) {
//                 console.warn('Text fetch error, will fallback to external view:', e.message);
//                 setViewerType('other');
//                 setViewerContent(fileUrl);
//                 setViewerDoc(doc);
//                 setViewerOpen(true);
//                 return;
//             }
//         }

//         // For other types (images), just open direct link
//         if (['png', 'jpg', 'jpeg', 'gif', 'bmp'].includes(ext)) {
//             setViewerType('image');
//             setViewerContent(fileUrl);
//             setViewerDoc(doc);
//             setViewerOpen(true);
//             return;
//         }

//         // Fallback: open in new tab
//         window.open(fileUrl, '_blank');
//     };

//     const closeViewer = () => {
//         setViewerOpen(false);
//         setViewerDoc(null);
//         setViewerContent(null);
//         setViewerType(null);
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
//                             <li><a href="#" onClick={() => handleNavClick('My Documents', '/dashboard')} className={`nav-link active`}>My Documents</a></li>
//                             <li><a href="#" onClick={() => handleNavClick('Upload', '/upload')} className={`nav-link`}>Upload</a></li>
//                             <li><a href="#" onClick={() => handleNavClick('Settings', '/settings')} className={`nav-link`}>Settings</a></li>
//                         </ul>
//                     </nav>
//                 </div>
//                 <div className="header-right">
//                     <div className="search-container"><FaSearch className="search-icon" /><input className="search-input" type="text" placeholder="Search documents..." /></div>
//                     <div className="user-profile-menu">
//                         <div className="user-profile-trigger" onClick={toggleDropdown}><div className="user-avatar">{userName[0]?.toUpperCase()}</div><span className="user-name-display">{userName}</span></div>
//                         {isDropdownOpen && (<div className="dropdown-menu"><a onClick={handleLogout} className="logout-btn" href="#">Logout</a></div>)}
//                     </div>
//                 </div>
//             </header>

//             <main className="dashboard-main">
//                 <section className="welcome-section">
//                     <h1>Welcome back, {userName}!</h1>
//                     <p>Manage your documents with AI-powered organization</p>
//                 </section>

//                 <section className="stats-cards-grid">
//                     <div className={`stat-card clickable ${activeFilter === 'Total Documents' ? 'active-filter' : ''}`} onClick={() => handleFilterClick('Total Documents')}>
//                         <div className="stat-content"><h3>Total Documents</h3><span className="stat-value">{stats.totalDocuments}</span></div><div className="stat-icon-container"><FaFileAlt /></div>
//                     </div>
//                     <div className={`stat-card clickable ${activeFilter === 'AI Organized' ? 'active-filter' : ''}`} onClick={() => handleFilterClick('AI Organized')}>
//                         <div className="stat-content"><h3>AI Organized</h3><span className="stat-value">{stats.aiOrganized}</span></div><div className="stat-icon-container"><FaBrain /></div>
//                     </div>
//                     <div className={`stat-card clickable ${activeFilter === 'Recent Uploads' ? 'active-filter' : ''}`} onClick={() => handleFilterClick('Recent Uploads')}>
//                         <div className="stat-content"><h3>Recent Uploads</h3><span className="stat-value">{stats.recentUploads}</span></div><div className="stat-icon-container"><FaClock /></div>
//                     </div>
//                     <div className={`stat-card clickable ${activeFilter === 'Categories' ? 'active-filter' : ''}`} onClick={() => handleFilterClick('Categories')}>
//                         <div className="stat-content"><h3>Categories</h3><span className="stat-value">{stats.categories}</span></div><div className="stat-icon-container"><FaFolderOpen /></div>
//                     </div>
//                 </section>

//                 <section className="document-list-section">
//                     <div className="document-list-header">
//                         <h2>{activeFilter}</h2>
//                         <div className="document-actions">
//                             <div className="filter-sort-group"><div className="filter-dropdown"><FaFilter className="icon" /><select className="filter-select"><option value="">Filter by Category</option></select></div><div className="sort-dropdown"><FaSortAlphaDown className="icon" /><select className="sort-select"><option value="">Sort by</option></select></div></div>
//                             <div className="view-toggle"><button className="view-btn active"><FaList /></button><button className="view-btn"><FaTh /></button></div>
//                         </div>
//                     </div>

//                     {activeFilter === 'Categories' ? (
//                         <div className="category-list">
//                             {categories.map(([name, count]) => (
//                                 <div key={name} className="category-card" onClick={() => {
//                                     // when clicking a category, filter to show documents in that category
//                                     setActiveFilter('Category: ' + name);
//                                     setFilteredDocuments(documents.filter(d => d.aiCategory === name));
//                                 }}>
//                                     <h3>{name}</h3>
//                                     <p>{count} {count > 1 ? 'Files' : 'File'}</p>
//                                 </div>
//                             ))}
//                         </div>
//                     ) : (
//                         <div className="document-list">
//                             {filteredDocuments.length > 0 ? (
//                                 filteredDocuments.map((doc) => (
//                                     <div key={doc.id} className="document-item" style={{ cursor: 'pointer' }} onClick={() => openDocumentViewer(doc)}>
//                                         <div className="doc-icon-large">📄</div>
//                                         <div className="doc-details">
//                                             <span className="doc-name">{doc.aiFilename || (doc.originalName || '').split('.')[0]}</span>
//                                             <div className="doc-tags">
//                                                 {doc.aiCategory && <span className={`doc-tag ${getTagClass(doc.aiCategory)}`}>{doc.aiCategory}</span>}
//                                             </div>
//                                             <span className="doc-date">
//                                                 Uploaded: {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'N/A'}
//                                             </span>
//                                         </div>
//                                     </div>
//                                 ))
//                             ) : (
//                                 <p className="empty-docs-message">No documents match the current filter.</p>
//                             )}
//                         </div>
//                     )}
//                 </section>
//             </main>

//             {/* Viewer Modal */}
//             {viewerOpen && (
//                 <div className="viewer-modal-overlay" onClick={closeViewer}>
//                     <div className="viewer-modal" onClick={(e) => e.stopPropagation()}>
//                         <div className="viewer-header">
//                             <h3>{viewerDoc?.aiFilename || viewerDoc?.originalName}</h3>
//                             <button className="close-btn" onClick={closeViewer}>Close</button>
//                         </div>
//                         <div className="viewer-body">
//                             {viewerType === 'pdf' && (
//                                 // Embed PDF
//                                 <iframe title="pdf-viewer" src={viewerContent} style={{ width: '100%', height: '80vh', border: 'none' }} />
//                             )}
//                             {viewerType === 'text' && (
//                                 <pre style={{ whiteSpace: 'pre-wrap', maxHeight: '80vh', overflow: 'auto' }}>{viewerContent}</pre>
//                             )}
//                             {viewerType === 'image' && (
//                                 <img src={viewerContent} alt={viewerDoc?.aiFilename || viewerDoc?.originalName} style={{ maxWidth: '100%', maxHeight: '80vh' }} />
//                             )}
//                             {viewerType === 'other' && (
//                                 <div>
//                                     <p>Unable to display inline. <a href={viewerContent} target="_blank" rel="noreferrer">Open file in new tab</a></p>
//                                 </div>
//                             )}
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default Dashboard;



// Dashboard.js

// Dashboard.js

// Dashboard.js

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaFileAlt, FaBrain, FaClock, FaFolderOpen, FaSearch, FaFilter, FaSortAlphaDown, FaList, FaTh, FaTrash } from 'react-icons/fa'; // Added FaTrash
import './Dashboard.css';

const Dashboard = () => {
    const navigate = useNavigate();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [userName, setUserName] = useState('User');

    const [documents, setDocuments] = useState([]);
    const [filteredDocuments, setFilteredDocuments] = useState([]);
    const [activeFilter, setActiveFilter] = useState('Total Documents');
    const [categories, setCategories] = useState([]);
    const [stats, setStats] = useState({ totalDocuments: 0, aiOrganized: 0, recentUploads: 0, categories: 0 });

    // ✅ NEW: State for search functionality
    const [searchQuery, setSearchQuery] = useState('');

    const [viewerOpen, setViewerOpen] = useState(false);
    const [viewerDoc, setViewerDoc] = useState(null);
    const [viewerContent, setViewerContent] = useState(null);
    const [viewerType, setViewerType] = useState(null);

    const calculateStats = (docs) => {
        const totalDocuments = docs.length;
        const aiOrganized = docs.filter(doc => doc.aiCategory && doc.aiCategory !== 'Uncategorized').length;
        const categoryCounts = docs.reduce((acc, doc) => {
            if (doc.aiCategory) acc[doc.aiCategory] = (acc[doc.aiCategory] || 0) + 1;
            return acc;
        }, {});
        setCategories(Object.entries(categoryCounts));
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentUploads = docs.filter(doc => doc.createdAt && new Date(doc.createdAt) > sevenDaysAgo).length;
        setStats({ totalDocuments, aiOrganized, recentUploads, categories: Object.keys(categoryCounts).length });
    };

    const fetchDocuments = async (id) => {
        try {
            const response = await fetch(`http://localhost:5000/documents/${id}`);
            if (!response.ok) throw new Error('Failed to fetch documents.');
            const fetchedDocuments = await response.json();
            setDocuments(fetchedDocuments);
            setFilteredDocuments(fetchedDocuments);
            setActiveFilter('Total Documents');
            calculateStats(fetchedDocuments);
        } catch (error) {
            console.error('Error fetching documents:', error);
        }
    };

    useEffect(() => {
        const nameFromStorage = localStorage.getItem('userName');
        const idFromStorage = localStorage.getItem('userId');
        if (nameFromStorage && idFromStorage) {
            setUserName(nameFromStorage);
            fetchDocuments(idFromStorage);
        } else {
            navigate('/');
        }
    }, [navigate]);

    // ✅ NEW: useEffect for handling live search with debouncing
    useEffect(() => {
        const performSearch = async () => {
            const userId = localStorage.getItem('userId');
            if (!userId) return;

            try {
                const response = await fetch(`http://localhost:5000/search/${userId}/${searchQuery.trim()}`);
                if (!response.ok) throw new Error('Search failed');
                const results = await response.json();
                setFilteredDocuments(results);
                setActiveFilter(`Search Results`);
            } catch (error) {
                console.error('Search error:', error);
            }
        };

        const debounceTimer = setTimeout(() => {
            if (searchQuery.trim().length > 1) {
                performSearch();
            } else {
                // When search is cleared, re-apply the last selected filter
                handleFilterClick(activeFilter.startsWith('Search') ? 'Total Documents' : activeFilter);
            }
        }, 300); // Debounce for 300ms

        return () => clearTimeout(debounceTimer);
    }, [searchQuery, documents]);


    const handleFilterClick = (filterType) => {
        setActiveFilter(filterType);
        setSearchQuery(''); // Clear search when a filter is clicked

        if (filterType === 'Total Documents') setFilteredDocuments(documents);
        else if (filterType === 'AI Organized') setFilteredDocuments(documents.filter(doc => doc.aiCategory && doc.aiCategory !== 'Uncategorized'));
        else if (filterType === 'Recent Uploads') {
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            setFilteredDocuments(documents.filter(doc => doc.createdAt && new Date(doc.createdAt) > sevenDaysAgo));
        } else if (filterType === 'Categories') setFilteredDocuments([]);
    };

    // ✅ NEW: Function to handle document deletion
    const handleDeleteDocument = async (docId, e) => {
        e.stopPropagation(); // Prevents the viewer from opening when the delete icon is clicked

        if (window.confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
            try {
                const response = await fetch(`http://localhost:5000/documents/${docId}`, { method: 'DELETE' });
                if (!response.ok) throw new Error('Failed to delete document.');

                // Update state to remove the document from the UI instantly
                const updatedDocuments = documents.filter(doc => doc.id !== docId);
                setDocuments(updatedDocuments);
                setFilteredDocuments(filteredDocuments.filter(doc => doc.id !== docId));
                calculateStats(updatedDocuments);

            } catch (error) {
                console.error('Deletion error:', error);
                alert('An error occurred while deleting the document.');
            }
        }
    };

    const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);
    const handleLogout = () => { localStorage.clear(); navigate('/'); };
    const getTagClass = (type) => {
        if (!type) return 'tag-uncategorized';
        return 'tag-' + type.toLowerCase().replace(/[\s/]/g, '-');
    };

    const openDocumentViewer = async (doc) => {
        if (!doc || !doc.filePath) return;
        const fileUrl = `http://localhost:5000/${doc.filePath}`;
        const ext = (doc.originalName || doc.aiFilename || '').split('.').pop()?.toLowerCase();
        
        if (ext === 'pdf') setViewerType('pdf');
        else if (['png', 'jpg', 'jpeg', 'gif'].includes(ext)) setViewerType('image');
        else if (['txt', 'md', 'json', 'csv'].includes(ext)) setViewerType('text');
        else { window.open(fileUrl, '_blank'); return; }

        setViewerContent(fileUrl);
        setViewerDoc(doc);
        setViewerOpen(true);
    };
    
    const closeViewer = () => { setViewerOpen(false); setViewerDoc(null); setViewerContent(null); setViewerType(null); };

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
                            <li><a href="#" onClick={() => navigate('/dashboard')} className={`nav-link active`}>My Documents</a></li>
                            <li><a href="#" onClick={() => navigate('/upload')} className={`nav-link`}>Upload</a></li>
                            <li><a href="#" onClick={() => navigate('/settings')} className={`nav-link`}>Settings</a></li>
                        </ul>
                    </nav>
                </div>
                <div className="header-right">
                    {/* ✅ MODIFIED: Search input is now a controlled component */}
                    <div className="search-container">
                        <FaSearch className="search-icon" />
                        <input 
                            className="search-input" 
                            type="text" 
                            placeholder="Search in all documents..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="user-profile-menu">
                        <div className="user-profile-trigger" onClick={toggleDropdown}><div className="user-avatar">{userName[0]?.toUpperCase()}</div><span className="user-name-display">{userName}</span></div>
                        {isDropdownOpen && (<div className="dropdown-menu"><a onClick={handleLogout} className="logout-btn" href="#">Logout</a></div>)}
                    </div>
                </div>
            </header>

            <main className="dashboard-main">
                <section className="welcome-section">
                    <h1>Welcome back, {userName}!</h1>
                    <p>Manage your documents with AI-powered organization</p>
                </section>

                <section className="stats-cards-grid">
                    <div className={`stat-card clickable ${activeFilter === 'Total Documents' ? 'active-filter' : ''}`} onClick={() => handleFilterClick('Total Documents')}><div className="stat-content"><h3>Total Documents</h3><span className="stat-value">{stats.totalDocuments}</span></div><div className="stat-icon-container"><FaFileAlt /></div></div>
                    <div className={`stat-card clickable ${activeFilter === 'AI Organized' ? 'active-filter' : ''}`} onClick={() => handleFilterClick('AI Organized')}><div className="stat-content"><h3>AI Organized</h3><span className="stat-value">{stats.aiOrganized}</span></div><div className="stat-icon-container"><FaBrain /></div></div>
                    <div className={`stat-card clickable ${activeFilter === 'Recent Uploads' ? 'active-filter' : ''}`} onClick={() => handleFilterClick('Recent Uploads')}><div className="stat-content"><h3>Recent Uploads</h3><span className="stat-value">{stats.recentUploads}</span></div><div className="stat-icon-container"><FaClock /></div></div>
                    <div className={`stat-card clickable ${activeFilter === 'Categories' ? 'active-filter' : ''}`} onClick={() => handleFilterClick('Categories')}><div className="stat-content"><h3>Categories</h3><span className="stat-value">{stats.categories}</span></div><div className="stat-icon-container"><FaFolderOpen /></div></div>
                </section>

                <section className="document-list-section">
                    <div className="document-list-header">
                        <h2>{activeFilter}</h2>
                        <div className="document-actions"><div className="filter-sort-group"><div className="filter-dropdown"><FaFilter className="icon" /><select className="filter-select"><option value="">Filter by Category</option></select></div><div className="sort-dropdown"><FaSortAlphaDown className="icon" /><select className="sort-select"><option value="">Sort by</option></select></div></div><div className="view-toggle"><button className="view-btn active"><FaList /></button><button className="view-btn"><FaTh /></button></div></div>
                    </div>

                    {activeFilter === 'Categories' ? (
                        <div className="category-list">{categories.map(([name, count]) => (<div key={name} className="category-card" onClick={() => { setActiveFilter('Category: ' + name); setFilteredDocuments(documents.filter(d => d.aiCategory === name)); }}><h3>{name}</h3><p>{count} {count > 1 ? 'Files' : 'File'}</p></div>))}</div>
                    ) : (
                        <div className="document-list">
                            {filteredDocuments.length > 0 ? (
                                filteredDocuments.map((doc) => (
                                    <div key={doc.id} className="document-item" style={{ cursor: 'pointer' }} onClick={() => openDocumentViewer(doc)}>
                                        {/* ✅ NEW: Delete icon with event handler */}
                                        <FaTrash className="delete-icon" onClick={(e) => handleDeleteDocument(doc.id, e)} />
                                        <div className="doc-icon-large">📄</div>
                                        <div className="doc-details">
                                            <span className="doc-name">{doc.aiFilename || (doc.originalName || '').split('.')[0]}</span>
                                            <div className="doc-tags">{doc.aiCategory && <span className={`doc-tag ${getTagClass(doc.aiCategory)}`}>{doc.aiCategory}</span>}</div>
                                            <span className="doc-date">Uploaded: {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'N/A'}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="empty-docs-message">No documents match the current filter.</p>
                            )}
                        </div>
                    )}
                </section>
            </main>

            {viewerOpen && (
                <div className="viewer-modal-overlay" onClick={closeViewer}>
                    <div className="viewer-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="viewer-header"><h3>{viewerDoc?.aiFilename || viewerDoc?.originalName}</h3><button className="close-btn" onClick={closeViewer}>Close</button></div>
                        <div className="viewer-body">
                            {viewerType === 'pdf' && (<iframe title="pdf-viewer" src={viewerContent} style={{ width: '100%', height: '80vh', border: 'none' }} />)}
                            {viewerType === 'text' && (<pre style={{ whiteSpace: 'pre-wrap', maxHeight: '80vh', overflow: 'auto' }}>{viewerContent}</pre>)}
                            {viewerType === 'image' && (<img src={viewerContent} alt={viewerDoc?.aiFilename || viewerDoc?.originalName} style={{ maxWidth: '100%', maxHeight: '80vh' }} />)}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;