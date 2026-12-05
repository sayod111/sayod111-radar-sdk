import unittest
from unittest.mock import MagicMock, patch
from email.message import Message
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from sayod111_radar import RadarClient

class CommercialContract(unittest.TestCase):
    def test_read_only_request_and_credentials(self):
        response = MagicMock()
        response.headers = Message()
        response.headers["Content-Type"] = "application/json"
        response.__enter__.return_value = response
        response.read.return_value = b'{"ok":true}'
        with patch("urllib.request.urlopen", return_value=response) as send:
            RadarClient("fixture", timeout=3).cached_audit("example.test")
        request = send.call_args.args[0]
        self.assertEqual(json.loads(request.data), {"domain":"example.test", "mode":"shopify", "cached_only":True})
        self.assertNotIn("Authorization", request.headers)
        self.assertEqual(request.unredirected_hdrs.get("Authorization"), "Bearer fixture")
        self.assertEqual(send.call_args.kwargs["timeout"], 3)

    def test_secure_transport_and_bounded_iteration(self):
        with self.assertRaises(ValueError):
            RadarClient("fixture", "http://example.test")
        with self.assertRaises(ValueError):
            RadarClient(timeout=float("inf"))
        client = RadarClient("fixture")
        pages = [{"data":[{"id":1}], "next_after_crd":10}, {"data":[{"id":1}], "next_after_crd":10}]
        with patch.object(client, "radar_page", side_effect=pages) as fetch:
            it = client.iter_radar("ria_wealth")
            self.assertEqual(next(it), {"id":1})
            with self.assertRaisesRegex(ValueError, "repeated cursor"):
                next(it)
            self.assertEqual(fetch.call_args.kwargs["cursor"], 10)
