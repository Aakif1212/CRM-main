import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getAWSCredentials } from "../API/index";
import appConfig from "../config/appConfig";


export const fetchAwsCredentials = async () => {
    try {
        const response = await getAWSCredentials();
        return response.data.data;
    } catch (error) {
        console.error("Error fetching AWS credentials:", error);
        throw error;
    }
};

export const uploadFilesToAWS = async (file, dateTime, baseFolder = "documents", subFolder = "", depName = "") => {
    try {
        const credentials = await fetchAwsCredentials();
        const s3Client = new S3Client({
            region: import.meta.env.VITE_REGION,
            requestChecksumCalculation: "WHEN_REQUIRED",
            credentials: {
                accessKeyId: credentials.AccessKeyId,
                secretAccessKey: credentials.SecretAccessKey,
                sessionToken: credentials.SessionToken,
            },
        });

        const sanitizedFileName = file.name.replace(/\s/g, "");
        const departmentPath = depName ? `${depName}/` : "";
        const subFolderPath = subFolder ? `${subFolder}/` : "";
        const fileName = `${baseFolder}/${subFolderPath}${departmentPath}${dateTime}_${sanitizedFileName}`;
        const bucketName = appConfig.aws.bucketName;

        const params = {
            Bucket: bucketName,
            Key: fileName,
            Body: file,
        };

        try {
            const command = new PutObjectCommand(params);
            await s3Client.send(command);
            const fileUrl = `https://${bucketName}.s3.amazonaws.com/${fileName}`;
            return fileUrl;
        } catch (uploadError) {
            console.error("Error uploading file:", uploadError);
            throw uploadError;
        }
    } catch (error) {
        console.error("Error in uploadFilesToAWS:", error);
        throw error;
    }
};
