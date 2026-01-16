import { useState, useRef, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import {
    Mail,
    Users,
    Send,
    Search,
    CheckSquare,
    Square,
    Bold,
    Italic,
    Underline,
    List,
    AlignLeft,
    AlignCenter,
    AlignRight,
    Link,
    Eye,
    AlertCircle,
    Loader2,
    ChevronDown,
    ChevronUp,
    ChevronLeft,
    ChevronRight
} from "lucide-react"
import useUserApi from "../../../hooks/useUserApi"
import useSendBulkEmail from "../../../hooks/useSendBulkEmail"
import { notification } from "../../../utils/notification"
import { useAuth } from "../../../providers/AuthProvider"
import useSuperAdmin from "../../../hooks/useSuperAdmin"
import CustomPagination from "../../../components/superAdmin/CustomPagination"
import useDebounce from "../../../hooks/useDebounce"
import { useQueryClient } from "@tanstack/react-query"
import { RichTextEditor, Link as TiptapLink } from '@mantine/tiptap'
import { useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import TextAlign from '@tiptap/extension-text-align'
import '@mantine/tiptap/styles.css'

export default function EmailManagment() {
    const [searchParams, setSearchParams] = useSearchParams()
    const tabFromUrl = searchParams.get('tab') || 'sent'
    const userIdFromUrl = searchParams.get('userId')
    const { user: currentUser } = useAuth()
    const queryClient = useQueryClient();

    const [selectedUsers, setSelectedUsers] = useState([])
    const [searchTerm, setSearchTerm] = useState("")
    const [subject, setSubject] = useState("")
    const [emailBody, setEmailBody] = useState("")
    const [showPreview, setShowPreview] = useState(false)
    const [activeTab, setActiveTab] = useState(tabFromUrl)
    const [errors, setErrors] = useState({})
    const [sentSearch, setSentSearch] = useState("")
    const [templatesOpen, setTemplatesOpen] = useState(true)
    const recipientCountRef = useRef(0) // Store recipient count for success message
    const hasSentEmailRef = useRef(false) // Track if we actually sent an email
    const debouncedSearch = useDebounce(sentSearch, 500);
    const debouncedUserSearch = useDebounce(searchTerm, 500);

    // Initialize Tiptap editor
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                link: false,
                heading: {
                    levels: [1, 2, 3],
                },
            }),
            TiptapLink.configure({
                openOnClick: false,
            }),
            TextAlign.configure({
                types: ['heading', 'paragraph'],
                defaultAlignment: 'left',
            }),
        ],
        content: emailBody || '',
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            setEmailBody(html);
            if (errors.content) {
                setErrors(prev => ({ ...prev, content: "" }))
            }
        },
        editorProps: {
            attributes: {
                class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[300px] p-4',
                style: 'direction: ltr; text-align: left;',
                dir: 'ltr',
            },
        },
    });

    const { useGetBulkEmailHistory } = useSuperAdmin();
    const [currentPage, setCurrentPage] = useState(1);
    const emailsPerPage = 10;

    const {
        data: emailHistoryData,
        isLoading: isLoadingHistory,
        error: historyError
    } = useGetBulkEmailHistory(debouncedSearch, currentPage, emailsPerPage);

    // Update activeTab when URL param changes
    useEffect(() => {
        const tabParam = searchParams.get('tab')
        if (tabParam === 'compose' || tabParam === 'sent') {
            setActiveTab(tabParam)
        }
    }, [searchParams])

    // Update URL when tab changes
    const handleTabChange = (tab) => {
        setActiveTab(tab)
        const newParams = new URLSearchParams(searchParams)
        newParams.set('tab', tab)
        // Don't remove userId if it exists, just update tab
        setSearchParams(newParams)
    }

    const sanitizeBidi = (html) => {
        try {
            // Remove bidi control characters: LRM, RLM, LRE/RLE/LRO/RLO/PDF, isolates
            return html.replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '')
        } catch {
            return html
        }
    }


    const templates = [
        {
            id: 'platform-update',
            title: 'Platform Update',
            badge: 'New Feature Announcement',
            emoji: '🚀',
            tint: '#E6F6FF',
            border: '#BDEAFF',
            subject: 'New Features Now Live on {{AppName}}',
            body: (
                `Hi {{AgentName}},<br/><br/>` +
                `We’ve added new features to make your experience on {{AppName}} even better:<br/>` +
                `<ul><li>{{Feature1}}</li><li>{{Feature2}}</li><li>{{Feature3}}</li></ul>` +
                `Try them out now from your dashboard:<br/>` +
                `<p><a href="{{DashboardLink}}">Explore Updates</a></p>` +
                `We’d love your feedback — it helps us improve continuously!<br/><br/>` +
                `Best,<br/>{{AdminName}}<br/>Admin | {{AppName}}`
            )
        },
        {
            id: 'performance-tips',
            title: 'Performance Tips',
            badge: 'Listing Optimization',
            emoji: '📈',
            tint: '#FFF7E6',
            border: '#FFE3A3',
            subject: 'Simple Tips to Get More Views on Your Listings',
            body: (
                `Hi {{AgentName}},<br/><br/>` +
                `Want to attract more potential buyers or tenants? Here are 3 quick ways to make your listings stand out:<br/>` +
                `<ol><li>Use high-quality images</li><li>Add complete property details (especially nearby landmarks)</li><li>Keep prices updated regularly</li></ol>` +
                `Check how your listings are performing and apply these tips today:<br/>` +
                `<p><a href="{{ListingsLink}}">View My Listings</a></p>` +
                `Best regards,<br/>{{AppName}} Team`
            )
        },
        {
            id: 'reengagement',
            title: 'Re-Engagement',
            badge: 'Inactive Agent',
            emoji: '💬',
            tint: '#FFF0F5',
            border: '#F7BED3',
            subject: 'We Miss You at {{AppName}} – Let’s Get You Back on Track!',
            body: (
                `Hi {{AgentName}},<br/><br/>` +
                `It’s been a while since you last updated your listings. New buyers are browsing every day — and we’d love to see your properties back in action.<br/>` +
                `Log in today to:<ul><li>Update existing listings</li><li>Add new properties</li><li>Reach more clients in your area</li></ul>` +
                `<p><a href="{{DashboardLink}}">Go to Dashboard</a></p>` +
                `Welcome back anytime,<br/>{{AppName}} Team`
            )
        },
        {
            id: 'seasonal-campaign',
            title: 'Seasonal Campaign',
            badge: 'Market Campaign',
            emoji: '✨',
            tint: '#F0F5FF',
            border: '#C7D2FE',
            subject: 'Peak Season Is Here – Make Your Listings Shine!',
            body: (
                `Hi {{AgentName}},<br/><br/>` +
                `The property market is heating up! Now’s the perfect time to refresh your listings or add new ones to attract active buyers.<br/>` +
                `Make sure your listings include:<ul><li>Updated photos</li><li>Accurate pricing</li><li>Engaging descriptions</li></ul>` +
                `Let’s make this season your best one yet!<br/>` +
                `<p><a href="{{DashboardLink}}">Update Listings</a></p>` +
                `— {{AppName}} Admin`
            )
        },
        {
            id: 'policy-update',
            title: 'Policy Update',
            badge: 'Maintenance Notice',
            emoji: '📑',
            tint: '#FFF0FF',
            border: '#F7C6FF',
            subject: 'Important Update: Policy & System Changes on {{AppName}}',
            body: (
                `Hi {{AgentName}},<br/><br/>` +
                `We’ve recently updated our platform policies to ensure a better and safer experience for all users.<br/>` +
                `You can read the updated terms here: <a href="{{PolicyLink}}">View Policy</a><br/><br/>` +
                `Additionally, please note that maintenance is scheduled on {{Date}} from {{StartTime}} to {{EndTime}}.<br/><br/>` +
                `Thank you for your understanding,<br/>{{AdminName}}<br/>Admin | {{AppName}}`
            )
        },
        {
            id: 'featured-listing',
            title: 'Featured Listing',
            badge: 'Promotional Campaign',
            emoji: '🧨',
            tint: '#E6FFF3',
            border: '#B6F0CF',
            subject: 'Feature Your Listings on {{AppName}}’s Homepage',
            body: (
                `Hi {{AgentName}},<br/><br/>` +
                `Want to increase visibility and attract more leads?<br/>` +
                `We’re offering limited-time spots for Featured Listings on {{AppName}}’s homepage and city pages.<br/>` +
                `<p><a href="{{UpgradeLink}}">Upgrade to Featured</a></p>` +
                `Boost your reach and get noticed by thousands of potential buyers this week!<br/><br/>` +
                `Cheers,<br/>{{AppName}} Team`
            )
        },
        {
            id: 'feedback-request',
            title: 'Feedback Request',
            badge: 'Survey',
            emoji: '📝',
            tint: '#F1F5F9',
            border: '#CBD5E1',
            subject: 'We’d Love Your Feedback on {{AppName}}',
            body: (
                `Hi {{AgentName}},<br/><br/>` +
                `Your experience matters to us! We’d love to know how {{AppName}} is working for you and what we can do better.<br/>` +
                `It only takes 2 minutes to share your thoughts:<br/>` +
                `<p><a href="{{FeedbackLink}}">Give Feedback</a></p>` +
                `Thank you for helping us grow together.<br/><br/>` +
                `Best,<br/>{{AdminName}}<br/>Admin | {{AppName}}`
            )
        },
        {
            id: 'newsletter',
            title: 'Newsletter',
            badge: 'Community Highlight',
            emoji: '📰',
            tint: '#FFF7ED',
            border: '#FED7AA',
            subject: 'This Month on {{AppName}} – Market Trends & Highlights',
            body: (
                `Hello {{AgentName}},<br/><br/>` +
                `Here's what's new this month on {{AppName}}:<br/>` +
                `<ul><li>Top-performing listings: {{Example1}}, {{Example2}}</li><li>Market insight: {{InsightSnippet}}</li><li>New tools: {{NewFeature}}</li></ul> <br/>` +
                `Keep your listings updated to stay competitive!<br/>` +
                `<p><a href="{{DashboardLink}}">Go to Dashboard</a></p> <br/><br/>` +
                `— {{AppName}} Team`
            )
        },
        {
            id: 'expired-listing',
            title: 'Expired Listing Reminder',
            badge: 'Renew Listings',
            emoji: '⏰',
            tint: '#FFF1F2',
            border: '#FECDD3',
            subject: 'Some of Your Listings Have Expired – Renew Today',
            body: (
                `Hi {{AgentName}},<br/><br/>` +
                `A few of your listings have expired and are no longer visible on the site.<br/>` +
                `Renew them now to continue attracting buyers:<br/>` +
                `<p><a href="{{RenewLink}}">Renew Listings</a></p>` +
                `Need help managing expired listings? Reply to this email — we’re here to help.<br/><br/>` +
                `Best,<br/>{{AppName}} Support`
            )
        },
        {
            id: 'thank-you',
            title: 'Thank You',
            badge: 'Milestone Recognition',
            emoji: '🙏',
            tint: '#F5F3FF',
            border: '#DDD6FE',
            subject: 'Thank You for Being a Valued Member of {{AppName}}',
            body: (
                `Hi {{AgentName}},<br/><br/>` +
                `We just wanted to thank you for being part of the {{AppName}} community.<br/>` +
                `You’ve uploaded {{NumberOfListings}} listings and reached {{TotalViews}} views — that’s incredible progress!<br/>` +
                `We’re glad to have you with us and look forward to your continued success.<br/><br/>` +
                `Cheers,<br/>{{AdminName}}<br/>Admin | {{AppName}}`
            )
        }
    ]

    // Function to replace template variables with actual data
    const replaceTemplateVariables = (text) => {
        if (!text) return text;

        // Get selected recipient names (comma-separated if multiple)
        const recipientNames = selectedUsers.length > 0
            ? selectedUsers
                .map(userId => {
                    const user = users.find(u => u.id === userId);
                    return user?.fullName || 'User';
                })
                .join(', ')
            : 'User';

        // Get admin name
        const adminName = currentUser?.fullName || 'Admin';

        // Get base URL - use production URL if available, otherwise use current origin
        const getBaseUrl = () => {
            // Check if we're in production/live environment
            const currentOrigin = window.location.origin;
            const isProduction = !currentOrigin.includes('localhost') && !currentOrigin.includes('127.0.0.1') && !currentOrigin.includes(':5174');

            // If in production, use current origin (which should be the live URL)
            if (isProduction) {
                return currentOrigin;
            }

            // For development, check if there's a production URL in env or use a default
            // You can set VITE_PUBLIC_FRONTEND_URL in your .env file for production URL
            const productionUrl = import.meta.env.VITE_PUBLIC_FRONTEND_URL;
            if (productionUrl) {
                return productionUrl;
            }

            // Fallback to current origin
            return currentOrigin;
        };

        const baseUrl = getBaseUrl();

        // Get user-specific routes based on role
        // For single user emails, use role-specific routes
        // For bulk emails, use generic routes that work for any logged-in user
        const getUserRoute = (routeType) => {
            // If sending to a single user, use their role-specific route
            if (selectedUsers.length === 1) {
                const user = users.find(u => u.id === selectedUsers[0]);
                const role = user?.role?.toLowerCase();

                if (routeType === 'dashboard') {
                    // Role-specific dashboard routes
                    if (role === 'agent') return `${baseUrl}/agent/dashboard`;
                    if (role === 'private-owner' || role === 'owner') return `${baseUrl}/private-owner/dashboard`;
                    if (role === 'developer') return `${baseUrl}/developer/dashboard`;
                    if (role === 'marketer') return `${baseUrl}/marketer/dashboard`;
                    return `${baseUrl}/dashboard`; // Fallback to generic
                } else if (routeType === 'listings') {
                    // Role-specific listings/projects routes
                    if (role === 'developer' || role === 'marketer') {
                        return `${baseUrl}/${role}/my-projects`;
                    } else if (role === 'agent') {
                        return `${baseUrl}/agent/my-listings`;
                    } else if (role === 'private-owner' || role === 'owner') {
                        return `${baseUrl}/private-owner/my-listings`;
                    }
                    return `${baseUrl}/dashboard`; // Fallback
                } else if (routeType === 'profile') {
                    // Role-specific profile routes
                    if (role === 'agent') return `${baseUrl}/agent/profile`;
                    if (role === 'private-owner' || role === 'owner') return `${baseUrl}/private-owner/profile`;
                    if (role === 'developer') return `${baseUrl}/developer/profile`;
                    if (role === 'marketer') return `${baseUrl}/marketer/profile`;
                    return `${baseUrl}/dashboard`; // Fallback
                }
            }

            // For bulk emails (multiple users), use generic routes
            // The app's routing will redirect users to their role-specific pages when they log in
            if (routeType === 'dashboard') {
                return `${baseUrl}/dashboard`; // Generic dashboard - redirects based on role
            } else if (routeType === 'listings') {
                // For bulk emails, we can't know all roles, so use a generic route
                // Users will be redirected to their appropriate page when they click
                return `${baseUrl}/dashboard`; // Redirect to dashboard, user can navigate to listings from there
            } else if (routeType === 'profile') {
                return `${baseUrl}/dashboard`; // Redirect to dashboard, user can navigate to profile from there
            }

            // Default fallback
            return `${baseUrl}/dashboard`;
        };

        // Example data for newsletter template
        const exampleListings = [
            'Luxury Apartment in Tel Aviv',
            'Modern Villa in Herzliya',
            'Beachfront Condo in Netanya',
            'Downtown Loft in Jerusalem',
            'Family Home in Haifa'
        ];

        // Get random examples from available listings or use defaults
        const example1 = exampleListings[0] || 'Premium Property Listing';
        const example2 = exampleListings[1] || 'Featured Property';

        const marketInsights = [
            'Property prices have increased by 8% this quarter',
            'High demand for properties in coastal areas',
            'New developments are driving market growth',
            'Rental yields are strong in urban centers'
        ];
        const insightSnippet = marketInsights[0] || 'Market trends show steady growth';

        const newFeatures = [
            'Enhanced property search filters',
            'Virtual tour integration',
            'AI-powered property recommendations',
            'Mobile app for on-the-go access',
            'Real-time notifications for new listings'
        ];
        const newFeature = newFeatures[0] || 'New dashboard features';

        // Feature examples for platform update template
        const features = [
            'Advanced property search with AI recommendations',
            'Real-time collaboration tools for teams',
            'Enhanced analytics dashboard',
            'Mobile app for iOS and Android',
            'Automated listing management',
            'Integrated payment processing',
            'Custom property reports',
            'Multi-language support',
            'Smart property matching algorithm',
            'Automated email notifications',
            'Advanced filtering and sorting options',
            'Property comparison tool',
            'Interactive map integration',
            'Document management system',
            'Client relationship management (CRM)',
            'Performance tracking and insights',
            'Bulk operations for listings',
            'Custom branding options'
        ];
        const feature1 = features[0] || 'Advanced search capabilities';
        const feature2 = features[1] || 'Team collaboration tools';
        const feature3 = features[2] || 'Enhanced analytics';

        // Additional important points that might be used in templates
        const importantPoints = [
            'Streamlined workflow for faster property management',
            'Secure data encryption and privacy protection',
            '24/7 customer support available',
            'Regular platform updates and improvements',
            'Comprehensive training resources and documentation',
            'Integration with popular real estate tools',
            'Customizable dashboard and reports',
            'Multi-user access with role-based permissions',
            'Automated backup and data recovery',
            'Advanced search and filtering capabilities'
        ];

        // Additional variables that might need data
        const numberOfListings = selectedUsers.length > 0
            ? Math.floor(Math.random() * 50) + 10 // Random number between 10-60 for demo
            : 25;
        const totalViews = numberOfListings * (Math.floor(Math.random() * 100) + 50); // Random views
        const date = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        const startTime = '10:00 PM';
        const endTime = '2:00 AM';

        // Replace variables
        let replaced = text
            .replace(/\{\{AgentName\}\}/g, recipientNames)
            .replace(/\{\{AppName\}\}/g, 'lifematch')
            .replace(/\{\{AdminName\}\}/g, adminName)
            .replace(/\{\{Example1\}\}/g, example1)
            .replace(/\{\{Example2\}\}/g, example2)
            .replace(/\{\{InsightSnippet\}\}/g, insightSnippet)
            .replace(/\{\{NewFeature\}\}/g, newFeature)
            .replace(/\{\{Feature1\}\}/g, feature1)
            .replace(/\{\{Feature2\}\}/g, feature2)
            .replace(/\{\{Feature3\}\}/g, feature3)
            .replace(/\{\{NumberOfListings\}\}/g, numberOfListings.toString())
            .replace(/\{\{TotalViews\}\}/g, totalViews.toString())
            .replace(/\{\{Date\}\}/g, date)
            .replace(/\{\{StartTime\}\}/g, startTime)
            .replace(/\{\{EndTime\}\}/g, endTime);

        // Replace link variables with user-specific and correct base URL
        replaced = replaced
            .replace(/\{\{DashboardLink\}\}/g, getUserRoute('dashboard'))
            .replace(/\{\{ListingsLink\}\}/g, getUserRoute('listings'))
            .replace(/\{\{ProfileLink\}\}/g, getUserRoute('profile'))
            .replace(/\{\{PolicyLink\}\}/g, `${baseUrl}/policy`)
            .replace(/\{\{UpgradeLink\}\}/g, `${baseUrl}/upgrade`)
            .replace(/\{\{FeedbackLink\}\}/g, `${baseUrl}/feedback`)
            .replace(/\{\{RenewLink\}\}/g, getUserRoute('listings')); // Renew link goes to listings page

        return replaced;
    }

    const handleApplyTemplate = (tpl) => {
        // Replace variables in subject
        const replacedSubject = replaceTemplateVariables(tpl.subject);
        setSubject(replacedSubject);
        if (errors.subject) setErrors(prev => ({ ...prev, subject: "" }))

        // Replace variables in body
        const replacedBody = replaceTemplateVariables(tpl.body);
        const wrapped = `<div dir="ltr" style="direction:ltr;text-align:left;unicode-bidi:normal">${replacedBody}</div>`
        const cleaned = sanitizeBidi(wrapped)
        setEmailBody(cleaned)
        if (editor) {
            editor.commands.setContent(cleaned)
        }
        if (errors.content) setErrors(prev => ({ ...prev, content: "" }))
        setShowPreview(false)
    }

    const {
        mutate: triggerSendBulkEmail,
        isPending,
        isSuccess,
        isError,
        error,
        data,
    } = useSendBulkEmail();

    const {
        users,
        fetchUsers,
        totalPages: usersTotalPages,
        totalCount: usersTotalCount,
        currentPage: usersCurrentPage,
        setCurrentPage: setUsersCurrentPage,
        loading: usersLoading,
    } = useUserApi();

    // Note: With pagination, search is handled by the API via fetchUsers
    // So we use users directly instead of filtering client-side
    const filteredUsers = users;

    const [usersPage, setUsersPage] = useState(1);
    const usersPerPage = 10;
    const previousSearchRef = useRef("");

    // Reset to page 1 when search term changes (after debounce)
    useEffect(() => {
        if (previousSearchRef.current !== debouncedUserSearch) {
            previousSearchRef.current = debouncedUserSearch;
            setUsersPage(1);
        }
    }, [debouncedUserSearch]);

    // Fetch users when page or search changes
    useEffect(() => {
        fetchUsers(usersPage, debouncedUserSearch, usersPerPage);
    }, [usersPage, debouncedUserSearch]);

    // Pre-select user(s) if userId is in URL (after users is loaded)
    useEffect(() => {
        if (userIdFromUrl && users.length > 0) {
            // Handle multiple user IDs (comma-separated)
            const userIds = userIdFromUrl.split(',').map(id => {
                const parsed = parseInt(id.trim())
                return !isNaN(parsed) ? parsed : null
            }).filter(id => id !== null)

            if (userIds.length > 0) {
                // Add all valid user IDs that aren't already selected
                setSelectedUsers(prev => {
                    const newUserIds = userIds.filter(id => !prev.includes(id))
                    return newUserIds.length > 0 ? [...prev, ...newUserIds] : prev
                })
                // Remove userId from URL after selecting
                const newParams = new URLSearchParams(searchParams)
                newParams.delete('userId')
                setSearchParams(newParams, { replace: true })
            }
        }
    }, [userIdFromUrl, users, searchParams, setSearchParams])

    useEffect(() => {
        // Only show success notification if we actually sent an email
        if (isSuccess && hasSentEmailRef.current) {
            const recipientCount = recipientCountRef.current;
            const message = recipientCount > 1
                ? "Bulk email sent successfully!"
                : "Email sent successfully!";

            notification(
                "Success",
                message,
                "green"
            );
            queryClient.invalidateQueries(["bulkEmailHistory"]);
            setActiveTab('sent')
            const newParams = new URLSearchParams(searchParams)
            newParams.set('tab', 'sent')
            setSearchParams(newParams)

            setSelectedUsers([]);
            setSubject("");
            setEmailBody("");
            if (editor) editor.commands.clearContent();
            setShowPreview(false);
            setErrors({});
            recipientCountRef.current = 0; // Reset after showing notification
            hasSentEmailRef.current = false; // Reset the flag
        }
    }, [isSuccess, searchParams, setSearchParams, queryClient, editor]);

    useEffect(() => {
        if (isError) {
            notification(
                "Error",
                error?.response?.data?.message || "Failed to send email. Please try again.",
                "red"
            );
        }
    }, [isError, error]);

    const handleSelectAll = () => {
        if (selectedUsers.length === filteredUsers.length) {
            setSelectedUsers([])
        } else {
            setSelectedUsers(filteredUsers.map((user) => user.id))
        }
    }

    const handleUserSelect = (userId) => {
        setSelectedUsers((prev) => (prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]))
        // Clear user selection error when user selects someone
        if (errors.users) {
            setErrors(prev => ({ ...prev, users: "" }))
        }
    }

    // Formatting is now handled by Tiptap editor controls

    const validateForm = () => {
        const newErrors = {}

        // Validate selected users
        if (selectedUsers.length === 0) {
            newErrors.users = "Please select at least one user to send the email to."
        }

        // Validate subject
        if (!subject.trim()) {
            newErrors.subject = "Please enter a subject for the email."
        } else if (subject.trim().length < 3) {
            newErrors.subject = "Subject must be at least 3 characters long."
        } else if (subject.trim().length > 200) {
            newErrors.subject = "Subject must not exceed 200 characters."
        }

        // Validate email body - get plain text from editor or HTML
        const plainTextBody = editor?.state.doc.textContent || emailBody.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
        if (!plainTextBody || !plainTextBody.trim()) {
            newErrors.content = "Please enter the email content."
        } else if (plainTextBody.trim().length < 10) {
            newErrors.content = "Email content must be at least 10 characters long."
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSendEmail = async () => {
        if (!validateForm()) {
            return
        }

        // Store recipient count before sending
        recipientCountRef.current = selectedUsers.length;
        // Mark that we're actually sending an email
        hasSentEmailRef.current = true;

        // Get content from Tiptap editor
        const content = editor?.getHTML() || emailBody || '';

        const emailData = {
            userIds: selectedUsers,
            subject: subject.trim(),
            content: content
        };

        triggerSendBulkEmail(emailData);
    }

    const clearForm = () => {
        setSelectedUsers([])
        setSubject("")
        setEmailBody("")
        if (editor) {
            editor.commands.clearContent()
        }
        setErrors({})
        setShowPreview(false)
    }

    // Sync editor content when emailBody changes (from templates, etc.)
    useEffect(() => {
        if (editor && emailBody && editor.getHTML() !== emailBody) {
            editor.commands.setContent(emailBody)
        }
    }, [emailBody, editor]);

    // Cleanup editor on unmount
    useEffect(() => {
        return () => {
            if (editor) {
                editor.destroy()
            }
        }
    }, [editor]);

    return (
        <div className="mx-auto px-4 py-4 h-[calc(100vh-80px)] overflow-y-auto" >
            <div className="bg-white p-4 rounded-md ">
                <div className="mb-8 border-b border-b-[#CBD5E1] pb-4">
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-foreground mb-2">Email Management</h2>
                            <p className="text-[#1E293B] text-[14px]">Manage and compose your email communications efficiently</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => handleTabChange('compose')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full  ${activeTab === 'compose' ? 'bg-[#10D1FC] text-white' : 'bg-gray-100 text-foreground hover:bg-muted'}`}
                            >
                                <Mail className="w-4 h-4" />
                                Compose Email
                            </button>
                            <button
                                onClick={() => handleTabChange('sent')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full  ${activeTab === 'sent' ? 'bg-[#10D1FC] text-white' : 'bg-gray-100 text-foreground hover:bg-muted'}`}
                            >
                                <Send className="w-4 h-4" />
                                Sent Email
                            </button>
                        </div>
                    </div>
                </div>

                {activeTab === 'compose' ? (
                    <>
                        {/* Templates Panel (Collapsible Card) */}
                        <div className="mb-6 rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_6px_18px_rgba(2,8,23,0.04)]">
                            <div className="flex items-center justify-between px-5 py-4 ">
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center justify-center w-7 h-7 rounded ">
                                        <Mail className="w-4 h-4 text-[#10D1FC]" />
                                    </span>
                                    <div className="text-[15px] font-semibold text-[#0F172A]">Email Templates</div>
                                </div>
                                <button
                                    onClick={() => setTemplatesOpen(v => !v)}
                                    className="w-8 h-8 inline-flex items-center justify-center rounded-full hover:bg-[#F1F5F9]"
                                    aria-label="Toggle templates"
                                >
                                    {templatesOpen ? <ChevronUp className="w-5 h-5 text-[#475569]" /> : <ChevronDown className="w-5 h-5 text-[#475569]" />}
                                </button>
                            </div>
                            {templatesOpen && (
                                <div className="px-5 pt-4 pb-5">
                                    <p className="text-[#64748B] text-sm mb-4">Drag and drop templates into the email composer or click "Use Template"</p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                                        {templates.map(tpl => (
                                            <div
                                                key={tpl.id}
                                                draggable
                                                onDragStart={(e) => {
                                                    e.dataTransfer.setData('application/json', JSON.stringify(tpl))
                                                }}
                                                className="rounded-xl p-4 hover:shadow-[0_6px_18px_rgba(2,8,23,0.06)] transition-shadow bg-white"
                                                style={{ backgroundColor: tpl.tint, border: `2px dashed ${tpl.border}` }}
                                            >
                                                <div className="items-start gap-3">
                                                    <div className="w-8 h-8 flex items-center justify-center text-[18px]"
                                                        style={{ borderRadius: '8px' }}
                                                    >{tpl.emoji}</div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="text-[14px] font-semibold text-[#0F172A] truncate">{tpl.title}</div>
                                                        <div className="text-[12px] text-[#64748B] truncate">{tpl.badge}</div>
                                                        <button
                                                            onClick={() => handleApplyTemplate(tpl)}
                                                            className="w-full mt-3 px-2 py-1 text-[12px] rounded-lg bg-[#0F172A] text-white hover:bg-[#1F2937]"
                                                        >
                                                            Use Template
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* User Selection Panel */}
                            <div className="lg:col-span-1">
                                <div className="bg-card rounded-xl shadow-sm border border-[#CBD5E1] p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-semibold text-card-foreground flex items-center">
                                            <Users className="w-5 h-5 mr-2" />
                                            Select Recipients
                                        </h3>
                                        <span className="text-sm text-muted-foreground">{selectedUsers.length} selected</span>
                                    </div>

                                    {errors.users && (
                                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
                                            <AlertCircle className="w-4 h-4 text-red-600" />
                                            <span className="text-red-700 text-sm">{errors.users}</span>
                                        </div>
                                    )}

                                    {/* Search */}
                                    <div className="relative mb-4">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                        <input
                                            type="text"
                                            placeholder="Search users..."
                                            value={searchTerm}
                                            onChange={(e) => {
                                                setSearchTerm(e.target.value);
                                                setUsersPage(1); // Reset to first page when searching
                                            }}
                                            className="w-full pl-10 pr-4 py-2 bg-white rounded-full border border-[#CBD5E1] 
                                               hover:border-[#94A3B8] 
                                               focus:border-[#10D1FC] focus:shadow-[0_0_4px_4px_#CCFAFF] 
                                               transition-all duration-200 outline-none"
                                        />
                                    </div>

                                    {/* Select All */}
                                    <div className="flex items-center justify-between mb-4 p-3 bg-muted rounded-lg">
                                        <button
                                            onClick={handleSelectAll}
                                            className="flex items-center space-x-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
                                        >
                                            {selectedUsers.length === filteredUsers.length && filteredUsers.length > 0 ? (
                                                <CheckSquare className="w-4 h-4" />
                                            ) : (
                                                <Square className="w-4 h-4" />
                                            )}
                                            <span>
                                                <span dir="ltr">({filteredUsers.length})</span>
                                                Select All{' '}
                                            </span>

                                        </button>
                                    </div>

                                    {/* User List */}
                                    <div className="space-y-2 max-h-96 overflow-y-auto">
                                        {usersLoading ? (
                                            <div className="flex items-center justify-center py-8">
                                                <Loader2 className="w-6 h-6 animate-spin text-[#10D1FC]" />
                                            </div>
                                        ) : filteredUsers.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                                                <Users className="w-8 h-8 mb-2 text-[#CBD5E1]" />
                                                <p className="text-sm">No users found</p>
                                            </div>
                                        ) : (
                                            filteredUsers.map((user) => (
                                                <div
                                                    key={user.id}
                                                    onClick={() => handleUserSelect(user.id)}
                                                    className={`flex items-center space-x-2 p-2 rounded-lg cursor-pointer transition-all duration-200 ${selectedUsers.includes(user.id)
                                                        ? "bg-primary/10 border border-primary/20"
                                                        : "hover:bg-muted border border-transparent"
                                                        }`}
                                                >
                                                    <div className="flex-shrink-0">
                                                        {selectedUsers.includes(user.id) ? (
                                                            <CheckSquare className="w-5 h-5 text-primary" />
                                                        ) : (
                                                            <Square className="w-5 h-5 text-muted-foreground" />
                                                        )}
                                                    </div>
                                                    <div className="relative w-12 h-12">
                                                        <img
                                                            src={user.profileImage || "/icons/profile-icon.png"}
                                                            alt={user.fullName || "User Avatar"}
                                                            className="w-full h-full object-cover rounded-full"
                                                        />
                                                        {/* Green dot indicator for active users */}
                                                        {user.active && (
                                                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium text-card-foreground truncate">{user.email}</p>
                                                        <div className="flex items-center space-x-1">
                                                            <p className="text-sm text-muted-foreground truncate">{user.fullName}</p>
                                                            <p className="text-sm text-muted-foreground truncate">- {user.role}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>

                                    {/* Pagination for Users */}
                                    {usersTotalPages > 1 && (
                                        <div className="mt-4 pt-4 border-t border-[#E2E8F0]">
                                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                                                <div className="text-xs text-[#64748B]">
                                                    Showing <span className="font-semibold text-[#0F172A]">{((usersPage - 1) * usersPerPage) + 1}</span> - <span className="font-semibold text-[#0F172A]">{Math.min(usersPage * usersPerPage, usersTotalCount)}</span> of <span className="font-semibold text-[#0F172A]">{usersTotalCount}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => setUsersPage(prev => Math.max(1, prev - 1))}
                                                        disabled={usersPage === 1}
                                                        className={`flex items-center justify-center w-7 h-7 rounded-md border transition-all ${usersPage === 1
                                                            ? 'border-[#E2E8F0] text-[#CBD5E1] cursor-not-allowed bg-[#F8FAFC]'
                                                            : 'border-[#CBD5E1] text-[#475569] hover:border-[#10D1FC] hover:text-[#10D1FC] hover:bg-[#EBFEFF] bg-white'
                                                            }`}
                                                    >
                                                        <ChevronLeft className="w-3.5 h-3.5 auto-rtl" />

                                                    </button>
                                                    <div className="flex items-center gap-1">
                                                        {/* Always show first page */}
                                                        {usersPage > 3 && usersTotalPages > 5 && (
                                                            <>
                                                                <button
                                                                    onClick={() => setUsersPage(1)}
                                                                    className="min-w-[28px] h-7 px-2 rounded-md text-xs font-medium transition-all bg-white text-[#475569] border border-[#CBD5E1] hover:border-[#10D1FC] hover:text-[#10D1FC]"
                                                                >
                                                                    1
                                                                </button>
                                                                {usersPage > 4 && (
                                                                    <span className="px-1 text-[#64748B] text-xs">...</span>
                                                                )}
                                                            </>
                                                        )}

                                                        {/* Show pages around current page */}
                                                        {Array.from({ length: Math.min(5, usersTotalPages) }, (_, i) => {
                                                            let pageNum;
                                                            if (usersTotalPages <= 5) {
                                                                pageNum = i + 1;
                                                            } else if (usersPage <= 3) {
                                                                pageNum = i + 1;
                                                            } else if (usersPage >= usersTotalPages - 2) {
                                                                pageNum = usersTotalPages - 4 + i;
                                                            } else {
                                                                pageNum = usersPage - 2 + i;
                                                            }
                                                            return (
                                                                <button
                                                                    key={pageNum}
                                                                    onClick={() => setUsersPage(pageNum)}
                                                                    className={`min-w-[28px] h-7 px-2 rounded-md text-xs font-medium transition-all ${usersPage === pageNum
                                                                        ? 'bg-[#10D1FC] text-white shadow-sm'
                                                                        : 'bg-white text-[#475569] border border-[#CBD5E1] hover:border-[#10D1FC] hover:text-[#10D1FC]'
                                                                        }`}
                                                                >
                                                                    {pageNum}
                                                                </button>
                                                            );
                                                        })}

                                                        {/* Always show last page if needed */}
                                                        {usersPage < usersTotalPages - 2 && usersTotalPages > 5 && (
                                                            <>
                                                                {usersPage < usersTotalPages - 3 && (
                                                                    <span className="px-1 text-[#64748B] text-xs">...</span>
                                                                )}
                                                                <button
                                                                    onClick={() => setUsersPage(usersTotalPages)}
                                                                    className="min-w-[28px] h-7 px-2 rounded-md text-xs font-medium transition-all bg-white text-[#475569] border border-[#CBD5E1] hover:border-[#10D1FC] hover:text-[#10D1FC]"
                                                                >
                                                                    {usersTotalPages}
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={() => setUsersPage(prev => Math.min(usersTotalPages, prev + 1))}
                                                        disabled={usersPage === usersTotalPages}
                                                        className={`flex items-center justify-center w-7 h-7 rounded-md border transition-all ${usersPage === usersTotalPages
                                                            ? 'border-[#E2E8F0] text-[#CBD5E1] cursor-not-allowed bg-[#F8FAFC]'
                                                            : 'border-[#CBD5E1] text-[#475569] hover:border-[#10D1FC] hover:text-[#10D1FC] hover:bg-[#EBFEFF] bg-white'
                                                            }`}
                                                    >
                                                        <ChevronRight className="w-3.5 h-3.5 auto-rtl" />





                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Email Composer */}
                            <div className="lg:col-span-2" style={{ direction: 'ltr' }}>
                                <div className="bg-card rounded-xl shadow-sm border border-[#CBD5E1] p-6" style={{ direction: 'ltr' }}>
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-lg font-semibold text-card-foreground flex items-center">
                                            <Mail className="w-5 h-5 mr-2" />
                                            Compose Email
                                        </h3>
                                        <button
                                            onClick={() => setShowPreview(!showPreview)}
                                            className="flex items-center space-x-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/90 transition-colors"
                                        >
                                            <Eye className="w-4 h-4" />
                                            <span>{showPreview ? "Edit" : "Preview"}</span>
                                        </button>
                                    </div>

                                    {!showPreview ? (
                                        <>
                                            {/* Subject */}
                                            <div className="mb-6">
                                                <label className="block text-sm font-medium text-card-foreground mb-2">
                                                    Subject *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={subject}
                                                    onChange={(e) => {
                                                        setSubject(e.target.value)
                                                        if (errors.subject) {
                                                            setErrors(prev => ({ ...prev, subject: "" }))
                                                        }
                                                    }}
                                                    placeholder="Enter email subject..."
                                                    dir="ltr"
                                                    className={`w-full px-4 py-3 bg-white rounded-full border transition-all duration-200 outline-none text-foreground placeholder-muted-foreground ${errors.subject
                                                        ? "border-red-500 focus:border-red-500 focus:shadow-[0_0_2px_4px_rgba(239,68,68,0.1)]"
                                                        : "border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#10D1FC] focus:shadow-[0_0_2px_4px_#CCFAFF]"
                                                        }`}
                                                />
                                                {errors.subject && (
                                                    <div className="mt-2 flex items-center space-x-2">
                                                        <AlertCircle className="w-4 h-4 text-red-600" />
                                                        <span className="text-red-700 text-sm">{errors.subject}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Rich Text Editor */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-card-foreground mb-2">
                                                    Email Content *
                                                </label>
                                                <div
                                                    onDrop={(e) => {
                                                        try {
                                                            const data = e.dataTransfer.getData('application/json')
                                                            if (data) {
                                                                const tpl = JSON.parse(data)
                                                                handleApplyTemplate(tpl)
                                                            }
                                                        } catch { }
                                                    }}
                                                    onDragOver={(e) => { e.preventDefault() }}
                                                >
                                                    {editor && (
                                                        <RichTextEditor editor={editor} style={{ direction: 'ltr' }}>
                                                            <RichTextEditor.Toolbar>
                                                                <RichTextEditor.ControlsGroup>
                                                                    <RichTextEditor.Bold />
                                                                    <RichTextEditor.Italic />
                                                                    <RichTextEditor.Underline />
                                                                    <RichTextEditor.Strikethrough />
                                                                    <RichTextEditor.ClearFormatting />
                                                                </RichTextEditor.ControlsGroup>
                                                                <RichTextEditor.ControlsGroup>
                                                                    <RichTextEditor.H1 />
                                                                    <RichTextEditor.H2 />
                                                                    <RichTextEditor.H3 />
                                                                </RichTextEditor.ControlsGroup>
                                                                <RichTextEditor.ControlsGroup>
                                                                    <RichTextEditor.BulletList />
                                                                    <RichTextEditor.OrderedList />
                                                                    <RichTextEditor.Blockquote />
                                                                </RichTextEditor.ControlsGroup>
                                                                <RichTextEditor.ControlsGroup>
                                                                    <RichTextEditor.AlignLeft />
                                                                    <RichTextEditor.AlignCenter />
                                                                    <RichTextEditor.AlignRight />
                                                                    <RichTextEditor.AlignJustify />
                                                                </RichTextEditor.ControlsGroup>
                                                                <RichTextEditor.ControlsGroup>
                                                                    <RichTextEditor.Link />
                                                                    <RichTextEditor.Unlink />
                                                                </RichTextEditor.ControlsGroup>
                                                                <RichTextEditor.ControlsGroup>
                                                                    <RichTextEditor.Undo />
                                                                    <RichTextEditor.Redo />
                                                                </RichTextEditor.ControlsGroup>
                                                            </RichTextEditor.Toolbar>
                                                            <RichTextEditor.Content
                                                                style={{
                                                                    minHeight: '300px',
                                                                    direction: 'ltr',
                                                                    textAlign: 'left'
                                                                }}
                                                                className={errors.content ? "border-red-500" : ""}
                                                            />
                                                        </RichTextEditor>
                                                    )}
                                                </div>
                                                {errors.content && (
                                                    <div className="mt-2 flex items-center space-x-2">
                                                        <AlertCircle className="w-4 h-4 text-red-600" />
                                                        <span className="text-red-700 text-sm">{errors.content}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </>
                                    ) : (
                                        /* Preview Mode */
                                        <div className="space-y-4">
                                            <div>
                                                <h4 className="text-sm font-medium text-card-foreground mb-2">Subject:</h4>
                                                <div className="p-3 bg-muted rounded-lg text-foreground">{subject || "No subject"}</div>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-medium text-card-foreground mb-2">Recipients:</h4>
                                                <div className="p-3 bg-muted rounded-lg">
                                                    {selectedUsers.length > 0 ? (
                                                        <div className="flex flex-wrap gap-2">
                                                            {selectedUsers.map((userId) => {
                                                                const user = users.find((u) => u.id === userId)
                                                                return user ? (
                                                                    <span
                                                                        key={userId}
                                                                        className="inline-flex items-center px-2 py-1 bg-primary/10 text-primary rounded-full text-xs"
                                                                    >
                                                                        {user.fullName}
                                                                    </span>
                                                                ) : null
                                                            })}
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted-foreground">No recipients selected</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-medium text-card-foreground mb-2">Content:</h4>
                                                <div
                                                    className="p-4 bg-muted rounded-lg min-h-[300px] text-foreground"
                                                    dangerouslySetInnerHTML={{
                                                        __html: emailBody || '<span class="text-muted-foreground">No content</span>',
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#CBD5E1]">
                                        <div className="text-sm text-muted-foreground">
                                            {selectedUsers.length > 0 && (
                                                <span>
                                                    Ready to send to {selectedUsers.length} recipient{selectedUsers.length !== 1 ? "s" : ""}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <button
                                                onClick={clearForm}
                                                disabled={isPending}
                                                className="px-6 py-2 border cursor-pointer border-[#CBD5E1] text-foreground rounded-full hover:bg-muted transition-colors disabled:opacity-50"
                                            >
                                                Clear All
                                            </button>
                                            <button
                                                onClick={handleSendEmail}
                                                disabled={isPending || selectedUsers.length === 0}
                                                className="flex items-center space-x-2 px-6 py-2 bg-primary text-white rounded-full cursor-pointer hover:bg-primary/90 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isPending ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <Send className="w-4 h-4" />
                                                )}
                                                <span>{isPending ? "Sending..." : "Send Email"}</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between mb-3 gap-4">
                            <div className="relative flex-1 max-w-xl">
                                <div className="absolute start-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#10D1FC] flex items-center justify-center">
                                    <Search className="w-4 h-4 text-white" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search by subject..."
                                    value={sentSearch}
                                    onChange={(e) => {
                                        setSentSearch(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full pl-12 pr-12 py-2 bg-white rounded-full border border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#10D1FC] focus:shadow-[0_0_4px_4px_#CCFAFF] transition-all duration-200 outline-none"
                                />
                            </div>
                            <div className="text-sm font-medium text-[#01A3FE] whitespace-nowrap">
                                {emailHistoryData?.paginationInfo?.count || 0} emails sent
                            </div>
                        </div>

                        {isLoadingHistory ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="w-8 h-8 animate-spin text-[#10D1FC]" />
                            </div>
                        ) : historyError ? (
                            <div className="flex items-center justify-center py-12 text-red-600">
                                <AlertCircle className="w-5 h-5 mr-2" />
                                Failed to load email history
                            </div>
                        ) : !emailHistoryData?.data || emailHistoryData.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                                <Mail className="w-12 h-12 mb-3 text-[#CBD5E1]" />
                                <p>No emails found</p>
                            </div>
                        ) : (
                            <>
                                {emailHistoryData.data.map(item => {
                                    const sentDate = new Date(item.sentAt);
                                    const formattedDate = sentDate.toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric'
                                    });
                                    const formattedTime = sentDate.toLocaleTimeString('en-US', {
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    });

                                    const getStatusBadge = (status) => {
                                        switch (status) {
                                            case 'sent':
                                                return { bg: 'bg-green-100', text: 'text-green-700', label: 'Sent' };
                                            case 'failed':
                                                return { bg: 'bg-red-100', text: 'text-red-600', label: 'Failed' };
                                            case 'partial':
                                                return { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Partial' };
                                            default:
                                                return { bg: 'bg-gray-100', text: 'text-gray-600', label: status };
                                        }
                                    };

                                    const statusBadge = getStatusBadge(item.status);
                                    const preview = item.emailContent
                                        .replace(/<[^>]*>/g, '')
                                        .substring(0, 100) + '...';

                                    return (
                                        <div key={item.id} className="flex items-center justify-between rounded-xl bg-card p-4 shadow-[0_6px_18px_rgba(2,8,23,0.06),0_0_0_1px_rgba(2,8,23,0.04)]">
                                            <div className="flex items-center gap-4 flex-1">
                                                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-[#EBFEFF]">
                                                    <Mail className="w-5 h-5 text-[#10D1FC]" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-[16px] font-semibold text-card-foreground truncate">
                                                        {item.emailSubject}
                                                    </div>
                                                    <div className="text-sm text-[#64748B] truncate">
                                                        {preview}
                                                    </div>
                                                    <div className="flex items-center gap-4 text-sm text-[#64748B] mt-1 flex-wrap">
                                                        <div className="flex items-center gap-1">
                                                            <Users className="w-4 h-4" />
                                                            {item.numberOfUsers} recipients
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <CheckSquare className="w-4 h-4 text-green-600" />
                                                            {item.successfulCount} sent
                                                        </div>
                                                        {item.failedCount > 0 && (
                                                            <div className="flex items-center gap-1">
                                                                <AlertCircle className="w-4 h-4 text-red-600" />
                                                                {item.failedCount} failed
                                                            </div>
                                                        )}
                                                        <div className="flex items-center gap-1">
                                                            <span className="w-2 h-2 rounded-full bg-[#94A3B8]"></span>
                                                            {formattedDate} {formattedTime}
                                                        </div>
                                                        {/* {item.sentBy && (
                                                            <div className="flex items-center gap-1">
                                                                By: {item.sentBy.fullName}
                                                            </div>
                                                        )} */}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusBadge.bg} ${statusBadge.text}`}>
                                                    {statusBadge.label}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}

                                {/* Pagination */}
                                {emailHistoryData?.paginationInfo && emailHistoryData.paginationInfo.pages > 1 && (
                                    <CustomPagination
                                        currentPage={currentPage}
                                        totalPages={emailHistoryData.paginationInfo.pages}
                                        totalItems={emailHistoryData.paginationInfo.count}
                                        itemsPerPage={emailsPerPage}
                                        onPageChange={setCurrentPage}
                                        itemLabel="Emails"
                                    />
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}