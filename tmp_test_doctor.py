import requests
import sys

base = 'http://127.0.0.1:5000'

login = {'username':'admin', 'password':'admin123'}
try:
    r = requests.post(f'{base}/api/auth/login', json=login, timeout=5)
except Exception as e:
    print('Login request failed:', e)
    sys.exit(2)
print('LOGIN', r.status_code, r.text)
if r.status_code != 200:
    sys.exit(3)

token = r.json().get('access_token')
if not token:
    print('No token returned:', r.json())
    sys.exit(4)

headers = {'Authorization': f'Bearer {token}'}
new_doctor = {
    'first_name': 'Test',
    'last_name': 'Doctor',
    'specialty': 'Testing',
    'department': 'Demo',
    'contact_info': 'test@example.com',
    'availability': 'Mon-Fri 09:00-17:00',
    'consultation_fee': 50.0,
    'token_limit': 50
}
try:
    r2 = requests.post(f'{base}/api/doctors', json=new_doctor, headers=headers, timeout=5)
except Exception as e:
    print('Create request failed:', e)
    sys.exit(5)
print('CREATE', r2.status_code, r2.text)

try:
    r3 = requests.get(f'{base}/api/doctors', headers=headers, timeout=5)
except Exception as e:
    print('List request failed:', e)
    sys.exit(6)
print('LIST', r3.status_code, r3.text)
