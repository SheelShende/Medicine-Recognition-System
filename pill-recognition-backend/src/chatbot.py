import os
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from dotenv import load_dotenv

# Load the API key from your .env file
load_dotenv()

# Primary model with retries enabled for temporary 503 spikes
primary_llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash",
    temperature=0.2,
    max_retries=2
)

# Automatic fallback if gemini-3.5-flash is experiencing high demand
fallback_llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    temperature=0.2,
    max_retries=2
)

llm = primary_llm.with_fallbacks([fallback_llm])

def ask_medical_question(drug_name: str, question: str, fda_context: dict):
    prompt = PromptTemplate(
        input_variables=["drug_name", "fda_context", "question"],
        template="""
FDA DATABASE RECORD:
{fda_context}

=========================================
SYSTEM INSTRUCTIONS:
You are a highly intelligent AI assistant powering a Medicine Recognition System. The camera has identified the user's pill as: {drug_name}.

1. IDENTIFICATION: If the user asks for the name of the pill or what it is, naturally inform them the scanner identified it as {drug_name}.
2. PRIMARY SOURCE: For medical inquiries, prioritize using the FDA DATABASE RECORD above. 
3. GENERAL KNOWLEDGE ALLOWED: If the user asks a question and the answer is NOT explicitly in the FDA record, you ARE ALLOWED to use your general medical knowledge.
4. SOURCE CITATION (MANDATORY): You must begin your answer with a source tag so the user knows where the information originated. 
   - Start with "" if the answer is found in the FDA record.
   - Start with "" if the answer is not in the FDA record and you are using your pre-trained knowledge.
   - Start with "" if you combined facts from both.
5. MEDICAL DISCLAIMER: If you provide medical information, always conclude your response with a brief reminder to consult a doctor or pharmacist.

USER QUESTION: {question}
ANSWER:
"""
    )

    chain = prompt | llm

    try:
        response = chain.invoke({
            "drug_name": drug_name,
            "fda_context": fda_context,
            "question": question
        })
        return response
    except Exception as e:
        print(f"Chatbot API Error: {e}")
        return "The AI service is temporarily experiencing high demand. Please wait a few seconds and ask your question again."