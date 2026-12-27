from sqlalchemy.engine import make_url
import pytest

from app.configure_cloud_db import connection_options, runtime_url


def test_runtime_url_round_trip():
    opts = connection_options("aws-0-ap-south-1.pooler.supabase.com", r"C:\test path\cert.pem")
    url = make_url(runtime_url("projectref", "test+password@#", opts))
    assert url.username == "arpit_shop_runtime.projectref"
    assert url.password == "test+password@#"
    assert url.port == 5432
    assert url.query["sslmode"] == "verify-full"
    assert url.query["sslrootcert"] == opts["sslrootcert"]


def test_untrusted_pooler_host_rejected():
    with pytest.raises(ValueError):
        connection_options("example.com", "cert.pem")
