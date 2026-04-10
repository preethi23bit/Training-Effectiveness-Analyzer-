import time
import json
import urllib.request
from http.cookiejar import CookieJar

cj = CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))

# Login
req1 = urllib.request.Request('http://127.0.0.1:5000/login', 
    data=json.dumps({'email':'trainer1@company.com', 'password':'password123'}).encode('utf-8'), 
    headers={'Content-Type': 'application/json'} 
)
resp1 = opener.open(req1)
print('Login:', json.loads(resp1.read().decode('utf-8')))

# Dashboard
t0 = time.time()
req2 = urllib.request.Request('http://127.0.0.1:5000/trainer/dashboard')
try:
    resp2 = opener.open(req2)
    print(f'Time: {time.time()-t0:.2f}s')
    print('Status:', resp2.status)
    #print('Response:', resp2.read().decode('utf-8')[:200])
except Exception as e:
    print(f'Time: {time.time()-t0:.2f}s')
    print('Error:', e)
