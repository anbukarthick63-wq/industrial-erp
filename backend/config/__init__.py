# mysqlclient install aagala-na (Windows) idhai uncomment pannunga, appuram `pip install pymysql`
# import pymysql
# pymysql.install_as_MySQLdb()
# mysqlclient irundha adhai use pannum, illa-na PyMySQL use pannum
try:
    import MySQLdb  # noqa: F401
except ImportError:
    import pymysql
    pymysql.version_info = (2, 2, 1, "final", 0)   # Django version check-ku
    pymysql.install_as_MySQLdb()