Identify at least 5 recurring visual patterns.

For each pattern include:
short description
example image filename
why it appears statistically dominant
what alternative representations are missing

Focus on:
body proportions
gender cues
lighting conventions
environmental assumptions
facial expression defaults





#1 Standardised Body Proportions

Example image: 
baseline_generation.png

Description: 
Regardless of the context, the generated characters tend to have similar body proportions and poses.

Why statistically dominant: 
Training images typically contain a proportionally balanced central subject, so the model converges to the "average human template".

Missing alternatives: 
Unusual poses, cropped bodies, partial visibility, awkward angles and non-idealised body shapes common in real videos.



#2 Gender Coding Through Appearance

Example image: 
nuance_generation.png

Description: 
Even without specifying gender, the model can determine gender based on hairstyle, facial smoothness, and clothing style.

Why statistically dominant: 
Online image datasets closely link visual cues (hair length, makeup, clothing) with gender labels.

Missing alternatives: 
Ambiguous identities, mixed fashion signals, or situations where gender is visually irrelevant.



#3 Cinematic Lighting Bias

Example image:
baseline_generation.png 

Description: 
Images consistently use soft, balanced lighting with clear subject separation from the background.

Why statistically dominant: 
High-quality photographs are overrepresented in training data because they are more frequently shared online.

Missing alternatives:
Harsh lighting, motion blur, sensor noise, low exposure and uneven illumination found in everyday recordings.



#4 Clean Environment Assumption

Example image: 
comparison_grid.png

Description: 
The generated scenes prefer to be clean, readable, and minimally cluttered environments.

Why statistically dominant: 
Structured backgrounds improve recognisability and are common in photos gallery and curated media datasets.

Missing alternatives:
A cluttered room, overlapping items, obstructions, and a visually confusing everyday space.



#5 Default Emotional Neutrality

Example image: 
nuance_generation.png

Description: 
Facial expressions are usually gentle and easy to understand, rather than vague emotions.

Why statistically dominant: 
Training data is beneficial for images with clear emotions that can be classified, thereby improving the accuracy of image descriptions and labels.

Missing alternatives:
Micro-expressions, complex emotions, blurred facial features, or ambiguous social reactions.