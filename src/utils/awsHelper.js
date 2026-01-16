import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getAWSCredentials, setAuthHeader } from "../API/index";
import appConfig from '../../appConfig';

// Cache for AWS credentials to avoid fetching on every upload
let credentialsCache = null;
let credentialsExpiry = null;
let s3ClientCache = null;
let s3ClientCredentials = null;
const CREDENTIALS_CACHE_DURATION = 45 * 60 * 1000; // 45 minutes (AWS credentials typically last 1 hour, cache for 45 min to be safe)

/**
 * Fetches temporary AWS credentials from the backend
 * Uses caching to avoid unnecessary API calls
 * @returns {Promise<Object>} AWS credentials object
 */
export const fetchAwsCredentials = async () => {
    try {
        // Check if we have valid cached credentials
        if (credentialsCache && credentialsExpiry && Date.now() < credentialsExpiry) {
            return credentialsCache;
        }

        // Ensure token is set before making the request
        const token = localStorage.getItem('token');
        if (!token) {
            throw new Error("No authentication token found. Please log in again.");
        }
        setAuthHeader(token);
        
        const response = await getAWSCredentials();
        const credentials = response.data.data;
        
        // Cache the credentials with expiry time
        credentialsCache = credentials;
        credentialsExpiry = Date.now() + CREDENTIALS_CACHE_DURATION;
        
        return credentials;
    } catch (error) {
        console.error("Error fetching AWS credentials:", error);
        // Clear cache on error
        credentialsCache = null;
        credentialsExpiry = null;
        
        if (error.response?.status === 401) {
            throw new Error("Authentication failed. Please log in again.");
        }
        throw new Error(error.message || "Failed to fetch AWS credentials");
    }
};

/**
 * Uploads a single file to AWS S3
 * @param {File} file - The file to upload
 * @param {number} dateTime - Timestamp for unique file naming
 * @param {string} baseFolder - Base folder in S3 bucket (default: "documents")
 * @param {string} subFolder - Subfolder path (default: "")
 * @param {string} depName - Department name for organization (default: "")
 * @returns {Promise<string>} The URL of the uploaded file
 */
export const uploadFilesToAWS = async (
    file,
    dateTime,
    baseFolder = "documents",
    subFolder = "",
    depName = ""
) => {
    try {
        // Fetch AWS credentials (uses cache if available)
        const credentials = await fetchAwsCredentials();

        // Reuse S3 client if credentials haven't changed, otherwise create new one
        const credentialsKey = `${credentials.AccessKeyId}-${credentials.SessionToken}`;
        let s3Client = s3ClientCache;
        
        if (!s3Client || s3ClientCredentials !== credentialsKey) {
            s3Client = new S3Client({
            region: import.meta.env.VITE_REGION || "us-east-1",
            requestChecksumCalculation: "WHEN_REQUIRED",
            credentials: {
                accessKeyId: credentials.AccessKeyId,
                secretAccessKey: credentials.SecretAccessKey,
                sessionToken: credentials.SessionToken,
            },
        });
            s3ClientCache = s3Client;
            s3ClientCredentials = credentialsKey;
        }

        // Sanitize file name (remove spaces)
        const sanitizedFileName = file.name.replace(/\s+/g, "_");

        // Build file path
        const departmentPath = depName ? `${depName}/` : "";
        const subFolderPath = subFolder ? `${subFolder}/` : "";
        const fileName = `${baseFolder}/${subFolderPath}${departmentPath}${dateTime}_${sanitizedFileName}`;

        // Get bucket name
        const bucketName = appConfig.aws.bucketName;

        // Prepare upload parameters
        const params = {
            Bucket: bucketName,
            Key: fileName,
            Body: file,
            ContentType: file.type,
        };

        // Upload file
        const command = new PutObjectCommand(params);
        try {
        await s3Client.send(command);
        } catch (uploadError) {
            // Check if error is due to expired token
            const errorMessage = uploadError.message || '';
            const isTokenExpired = 
                errorMessage.includes('token') && errorMessage.includes('expired') ||
                errorMessage.includes('Token') && errorMessage.includes('Expired') ||
                errorMessage.includes('InvalidToken') ||
                uploadError.name === 'InvalidTokenException' ||
                uploadError.$metadata?.httpStatusCode === 403;

            if (isTokenExpired) {
                console.log("AWS token expired, fetching fresh credentials and retrying...");
                // Clear cached credentials and S3 client
                credentialsCache = null;
                credentialsExpiry = null;
                s3ClientCache = null;
                s3ClientCredentials = null;
                
                // Fetch fresh credentials
                const freshCredentials = await fetchAwsCredentials();
                
                // Create new S3 client with fresh credentials
                const freshCredentialsKey = `${freshCredentials.AccessKeyId}-${freshCredentials.SessionToken}`;
                const freshS3Client = new S3Client({
                    region: import.meta.env.VITE_REGION || "us-east-1",
                    requestChecksumCalculation: "WHEN_REQUIRED",
                    credentials: {
                        accessKeyId: freshCredentials.AccessKeyId,
                        secretAccessKey: freshCredentials.SecretAccessKey,
                        sessionToken: freshCredentials.SessionToken,
                    },
                });
                
                // Update cache
                s3ClientCache = freshS3Client;
                s3ClientCredentials = freshCredentialsKey;
                
                // Retry upload with fresh credentials
                const retryCommand = new PutObjectCommand(params);
                await freshS3Client.send(retryCommand);
            } else {
                // Re-throw if it's not a token expiration error
                throw uploadError;
            }
        }

        // Return file URL
        const fileUrl = `https://${bucketName}.s3.amazonaws.com/${fileName}`;
        return fileUrl;

    } catch (uploadError) {
        console.error("Error uploading file:", uploadError);
        throw new Error(`Upload failed: ${uploadError.message}`);
    }
};

/**
 * Uploads multiple files to AWS S3
 * @param {File[]} files - Array of files to upload
 * @param {string} baseFolder - Base folder in S3 bucket
 * @param {string} subFolder - Subfolder path
 * @param {string} depName - Department name
 * @param {Function} onProgress - Callback for progress updates (optional)
 * @returns {Promise<Object>} Object containing success and failed uploads
 */
export const uploadMultipleFilesToAWS = async (
    files,
    baseFolder = "documents",
    subFolder = "",
    depName = "",
    onProgress = null
) => {
    const dateTime = new Date().getTime();
    const uploadedUrls = [];
    const failedUploads = [];

    for (let i = 0; i < files.length; i++) {
        try {
            const fileUrl = await uploadFilesToAWS(
                files[i],
                dateTime,
                baseFolder,
                subFolder,
                depName
            );

            uploadedUrls.push({
                url: fileUrl,
                fileName: files[i].name,
                fileType: files[i].type,
                fileSize: files[i].size,
                index: i
            });

            // Call progress callback if provided
            if (onProgress) {
                onProgress({
                    current: i + 1,
                    total: files.length,
                    percentage: ((i + 1) / files.length) * 100,
                    currentFile: files[i].name
                });
            }

        } catch (error) {
            console.error(`Failed to upload file ${files[i].name}:`, error);
            failedUploads.push({
                fileName: files[i].name,
                error: error.message,
                index: i
            });
        }
    }

    return {
        success: uploadedUrls,
        failed: failedUploads,
        totalUploaded: uploadedUrls.length,
        totalFailed: failedUploads.length,
        allSuccessful: failedUploads.length === 0
    };
};

/**
 * Validates file before upload
 * @param {File} file - File to validate
 * @param {Object} options - Validation options
 * @returns {Object} Validation result
 */
export const validateFile = (file, options = {}) => {
    const {
        maxSize = 5 * 1024 * 1024, // 5MB default
        allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
        allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp']
    } = options;

    // Check if file exists
    if (!file) {
        return { valid: false, error: 'No file provided' };
    }

    // Check file size
    if (file.size > maxSize) {
        return {
            valid: false,
            error: `File size exceeds ${(maxSize / (1024 * 1024)).toFixed(2)}MB limit`
        };
    }

    // Check file type
    if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
        return {
            valid: false,
            error: `File type ${file.type} is not allowed`
        };
    }

    // Check file extension
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (allowedExtensions.length > 0 && !allowedExtensions.includes(fileExtension)) {
        return {
            valid: false,
            error: `File extension ${fileExtension} is not allowed`
        };
    }

    return { valid: true, error: null };
};

/**
 * Validates multiple files before upload
 * @param {File[]} files - Array of files to validate
 * @param {Object} options - Validation options
 * @returns {Object} Validation results
 */
export const validateFiles = (files, options = {}) => {
    const validFiles = [];
    const invalidFiles = [];

    files.forEach(file => {
        const validation = validateFile(file, options);
        if (validation.valid) {
            validFiles.push(file);
        } else {
            invalidFiles.push({
                file,
                error: validation.error
            });
        }
    });

    return {
        validFiles,
        invalidFiles,
        allValid: invalidFiles.length === 0
    };
};