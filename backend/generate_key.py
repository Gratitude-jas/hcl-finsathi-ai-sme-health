from cryptography.fernet import Fernet

# Generate secure encryption key (44 characters, starts with gAAAAA...)
key = Fernet.generate_key()
print("ENCRYPT_KEY=" + key.decode())
print("\nCopy the ENTIRE line above to your .env file")
