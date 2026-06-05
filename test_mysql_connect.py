import pymysql
creds = [('root', ''), ('root', 'root')]
for user, pwd in creds:
    try:
        conn = pymysql.connect(host='127.0.0.1', user=user, password=pwd, db='mysql', connect_timeout=5)
        print(f'{user}:{pwd} OK')
        conn.close()
    except Exception as e:
        print(f'{user}:{pwd} failed: {e}')
