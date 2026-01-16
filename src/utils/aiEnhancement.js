import { notifications } from "@mantine/notifications";

export const validateDescription = (description) => {
    const trimmedDescription = description?.trim();

    if (!trimmedDescription) {
        return {
            isValid: false,
            error: 'Please enter a property description first.'
        };
    }

    // Check if description has at least 10 characters (excluding spaces)
    const actualTextLength = trimmedDescription.replace(/\s+/g, '').length;
    if (actualTextLength < 10) {
        return {
            isValid: false,
            error: 'Please provide a more detailed description (at least 10 characters).'
        };
    }

    // Check if description contains only repeated characters or meaningless text
    const uniqueChars = new Set(trimmedDescription.toLowerCase().replace(/\s+/g, '')).size;
    if (uniqueChars < 5) {
        return {
            isValid: false,
            error: 'Please provide a meaningful property description.'
        };
    }

    return {
        isValid: true,
        description: trimmedDescription
    };
};

export const enhanceTextWithAI = async (text, options = {}) => {
    const {
        systemPrompt = "You are a professional real estate copywriter. Enhance property descriptions to make them more appealing, professional, and engaging while maintaining accuracy. Keep descriptions under 500 characters and focus on highlighting key features and benefits.",
        maxLength = 500,
        temperature = 0.7,
        model = "gpt-4o-mini"
    } = options;

    try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model,
                messages: [
                    {
                        role: "system",
                        content: systemPrompt
                    },
                    {
                        role: "user",
                        content: `Enhance the following property description to make it more professional and appealing:\n\n"${text}"\n\nProvide only the enhanced description without any additional commentary, quotes, or explanations.`
                    }
                ],
                max_tokens: 500,
                temperature
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || `API request failed: ${response.status}`);
        }

        const data = await response.json();
        let enhanced = data.choices[0].message.content.trim();

        // Remove any quotes that might be around the response
        enhanced = enhanced.replace(/^["']|["']$/g, '');

        // Ensure it's under the specified max length
        if (enhanced.length > maxLength) {
            enhanced = enhanced.substring(0, maxLength - 3) + '...';
        }

        return enhanced;
    } catch (error) {
        console.error('Error enhancing text:', error);

        // Determine specific error message
        let errorMessage = 'Failed to enhance description. Please try again.';

        if (error.message.includes('API key')) {
            errorMessage = 'Invalid API key';
        } else if (error.message.includes('rate limit')) {
            errorMessage = 'Rate limit exceeded. Please try again in a moment.';
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
            errorMessage = 'Network error. Please check your connection.';
        }

        throw new Error(errorMessage);
    }
};

export const enhancePropertyDescription = async (
    description,
    onSuccess,
    onError,
    options = {}
) => {
    // Validate description
    const validation = validateDescription(description);

    if (!validation.isValid) {
        notifications.show({
            title: 'Invalid Description',
            message: validation.error,
            color: 'orange',
        });
        if (onError) onError(new Error(validation.error));
        return;
    }

    try {
        const enhanced = await enhanceTextWithAI(validation.description, options);

        notifications.show({
            title: 'Enhancement Applied',
            message: 'Your property description has been enhanced successfully.',
            color: 'green',
        });

        if (onSuccess) onSuccess(enhanced);

        return enhanced;
    } catch (error) {
        notifications.show({
            title: 'Enhancement Failed',
            message: error.message,
            color: 'red',
        });

        if (onError) onError(error);
        throw error;
    }
};