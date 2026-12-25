import unittest
import importlib.util
from pathlib import Path
from tempfile import TemporaryDirectory

spec=importlib.util.spec_from_file_location('package_source',Path(__file__).resolve().parents[1]/'scripts/package.py')
pkg=importlib.util.module_from_spec(spec)
spec.loader.exec_module(pkg)

class Safety(unittest.TestCase):
    def test_existing_preserved(self):
        with TemporaryDirectory() as d:
            p=Path(d)/'old.zip';p.write_bytes(b'original')
            with self.assertRaises(FileExistsError): pkg.pack(p)
            self.assertEqual(p.read_bytes(),b'original')
    def test_inside_rejected(self):
        with self.assertRaises(ValueError): pkg.pack(pkg.ROOT/'README.md')
    def test_symlink_output_ancestor(self):
        with TemporaryDirectory() as d:
            p=Path(d);(p/'dest').mkdir();(p/'alias').symlink_to(p/'dest',target_is_directory=True)
            with self.assertRaises(ValueError): pkg.pack(p/'alias'/'new.zip')
            self.assertFalse((p/'dest'/'new.zip').exists())
    def test_source_ancestor(self):
        with TemporaryDirectory() as d:
            p=Path(d);(p/'source').mkdir();(p/'outside').mkdir()
            (p/'source'/'alias').symlink_to(p/'outside',target_is_directory=True)
            (p/'outside'/'file').write_bytes(b'fictitious')
            old_root,old_files=pkg.ROOT,pkg.FILES
            try:
                pkg.ROOT,pkg.FILES=p/'source',('alias/file',)
                with self.assertRaises(ValueError):pkg.pack(p/'new.zip')
                self.assertFalse((p/'new.zip').exists())
            finally:pkg.ROOT,pkg.FILES=old_root,old_files

if __name__=='__main__': unittest.main()
